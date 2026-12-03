import SystemAnnouncement from "../models/SystemAnnouncement.js";
import User from "../models/User.js";
import sendEmail from "../utils/sendEmail.js";

// POST /api/system-announcements
export const sendSystemAnnouncement = async (req, res) => {
  try {
    const { title, message } = req.body;

    if (!title || !message) {
      return res.status(400).json({ success: false, message: "Title and message are required" });
    }

    // 1. Save the announcement to DB
    const announcement = await SystemAnnouncement.create({
      title,
      message,
      sentBy: req.user._id,
    });

    // 2. Find all School Admins and Proprietors
    const recipients = await User.find({
      role: { $in: ["proprietor", "admin"] },
      isActive: true,
    }).select("email fullName");

    if (recipients.length === 0) {
      return res.json({ success: true, message: "Announcement saved, but no school admins found to email." });
    }

    // 3. Send emails using Promise.allSettled (so one bad email doesn't stop the rest)
    const emailPromises = recipients.map((user) => {
      const html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 10px;">
          <h2 style="color: #0b2b4f; text-align: center;">CodeSmartNG System Update</h2>
          <p style="color: #334155; font-size: 16px;">Hello ${user.fullName},</p>
          <div style="background-color: #f8fafc; padding: 15px; border-left: 4px solid #1b4a7a; margin: 20px 0;">
            <h3 style="color: #0f172a; margin-top: 0;">${title}</h3>
            <p style="color: #334155; white-space: pre-wrap;">${message}</p>
          </div>
          <p style="color: #64748b; font-size: 14px;">Log in to your dashboard to view more details.</p>
          <div style="text-align: center; margin-top: 30px;">
            <a href="${process.env.CLIENT_URL}/login" style="background-color: #1b4a7a; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; font-weight: bold;">Go to Dashboard</a>
          </div>
        </div>
      `;

      return sendEmail({
        email: user.email,
        subject: `[CodeSmartNG] ${title}`,
        message: `${title}\n\n${message}`,
        html,
      });
    });

    const results = await Promise.allSettled(emailPromises);
    const successCount = results.filter((r) => r.status === "fulfilled").length;

    // 4. Update the recipient count
    announcement.recipientCount = successCount;
    await announcement.save();

    res.json({
      success: true,
      message: `Announcement sent successfully to ${successCount} school admins.`,
      data: { announcement },
    });
  } catch (err) {
    console.error("sendSystemAnnouncement error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/system-announcements
export const getSystemAnnouncements = async (req, res) => {
  try {
    const announcements = await SystemAnnouncement.find()
      .populate("sentBy", "fullName")
      .sort({ createdAt: -1 })
      .limit(50);
    res.json({ success: true, data: { announcements } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
