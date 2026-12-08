
const express = require("express");

const Profile = require("../models/profile");
const User = require("../models/user");
const authMiddleware = require("../middleware/auth");

const router = express.Router();

const allowedFields = [
  "profileImage",
  "dateOfBirth",
  "gender",
  "nationality",
  "phone",
  "alternatePhone",
  "address",
  "city",
  "state",
  "postalCode",
  "country",
  "occupation",
  "company",
  "education",
  "skills",
  "experience",
  "bio",
  "website",
];

// Calculate profile completion
const calculateCompletion = (profile) => {
  const fields = [
    profile.profileImage,
    profile.dateOfBirth,
    profile.gender,
    profile.nationality,
    profile.phone,
    profile.address,
    profile.city,
    profile.country,
    profile.occupation,
    profile.education,
    profile.bio,
  ];

  const completed = fields.filter(
    (value) =>
      value !== null &&
      value !== undefined &&
      String(value).trim() !== ""
  ).length;

  return Math.round((completed / fields.length) * 100);
};

// GET PROFILE
router.get("/", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select(
      "name email"
    );

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    let profile = await Profile.findOne({
      user: req.userId,
    });

    if (!profile) {
      profile = await Profile.create({
        user: req.userId,
      });
    }

    res.json({
      message: "Profile fetched successfully",
      user,
      profile,
      completion: calculateCompletion(profile),
    });

  } catch (error) {
    console.error("Get profile error:", error);

    res.status(500).json({
      message: "Unable to fetch profile",
    });
  }
});

// UPDATE PROFILE
router.put("/", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    // Validate gender
    if (
      updates.gender !== undefined &&
      !["Male", "Female", "Other", "Prefer not to say", ""]
        .includes(updates.gender)
    ) {
      return res.status(400).json({
        message: "Invalid gender",
      });
    }

    // Validate date of birth
    if (updates.dateOfBirth !== undefined) {
      if (updates.dateOfBirth === "") {
        updates.dateOfBirth = null;
      } else {
        const date = new Date(updates.dateOfBirth);

        if (Number.isNaN(date.getTime()) || date > new Date()) {
          return res.status(400).json({
            message: "Invalid date of birth",
          });
        }

        updates.dateOfBirth = date;
      }
    }

    // Validate experience
    if (updates.experience !== undefined) {
      const experience = Number(updates.experience);

      if (
        !Number.isInteger(experience) ||
        experience < 0 ||
        experience > 80
      ) {
        return res.status(400).json({
          message: "Experience must be between 0 and 80",
        });
      }

      updates.experience = experience;
    }

    // Validate skills
    if (updates.skills !== undefined) {
      if (
        !Array.isArray(updates.skills) ||
        !updates.skills.every(
          (skill) => typeof skill === "string"
        )
      ) {
        return res.status(400).json({
          message: "Skills must be an array of strings",
        });
      }

      updates.skills = updates.skills
        .map((skill) => skill.trim())
        .filter(Boolean);
    }

    // Update basic user information separately
    const { name, email } = req.body;

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          message: "Name cannot be empty",
        });
      }

      user.name = name.trim();
    }

    if (email !== undefined) {
      if (typeof email !== "string") {
        return res.status(400).json({
          message: "Invalid email address",
        });
      }

      const normalizedEmail = email.trim().toLowerCase();

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        return res.status(400).json({
          message: "Invalid email address",
        });
      }

      const existingUser = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: req.userId },
      });

      if (existingUser) {
        return res.status(409).json({
          message: "Email already belongs to another account",
        });
      }

      user.email = normalizedEmail;
    }

    await user.save();

    // Validate and update social links
    if (req.body.socialLinks !== undefined) {
      const links = req.body.socialLinks;

      if (
        !links ||
        typeof links !== "object" ||
        Array.isArray(links)
      ) {
        return res.status(400).json({
          message: "Invalid social links",
        });
      }

      for (const key of ["linkedin", "github", "instagram"]) {
        if (
          links[key] !== undefined &&
          typeof links[key] !== "string"
        ) {
          return res.status(400).json({
            message: "Social links must be text values",
          });
        }

        updates[`socialLinks.${key}`] = links[key];
      }
    }

    // Validate and update preferences
    if (req.body.preferences !== undefined) {
      const preferences = req.body.preferences;

      if (
        !preferences ||
        typeof preferences !== "object" ||
        Array.isArray(preferences)
      ) {
        return res.status(400).json({
          message: "Invalid preferences",
        });
      }

      const { language, theme, notifications } = preferences;

      if (language !== undefined) {
        if (typeof language !== "string") {
          return res.status(400).json({
            message: "Invalid language",
          });
        }

        updates["preferences.language"] = language;
      }

      if (theme !== undefined) {
        if (!["Light", "Dark", "System"].includes(theme)) {
          return res.status(400).json({
            message: "Invalid theme",
          });
        }

        updates["preferences.theme"] = theme;
      }

      if (notifications !== undefined) {
        if (typeof notifications !== "boolean") {
          return res.status(400).json({
            message: "Invalid notification preference",
          });
        }

        updates["preferences.notifications"] = notifications;
      }
    }

    let profile = await Profile.findOne({
      user: req.userId,
    });

    if (!profile) {
      profile = new Profile({
        user: req.userId,
      });
    }

    for (const [field, value] of Object.entries(updates)) {
      if (field.includes(".")) {
        const [parent, child] = field.split(".");
        profile[parent][child] = value;
      } else {
        profile[field] = value;
      }
    }

    profile.isProfileComplete =
      calculateCompletion({
        ...profile.toObject(),
        ...updates,
      }) === 100;

    await profile.save();

    res.json({
      message: "Profile updated successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
      profile,
      completion: calculateCompletion(profile),
    });

  } catch (error) {
    console.error("Update profile error:", error);

    res.status(500).json({
      message: "Unable to update profile",
    });
  }
});

// DELETE EXTENDED PROFILE
router.delete("/", authMiddleware, async (req, res) => {
  try {
    await Profile.findOneAndDelete({
      user: req.userId,
    });

    res.json({
      message: "Extended profile deleted successfully",
    });

  } catch (error) {
    console.error("Delete profile error:", error);

    res.status(500).json({
      message: "Unable to delete profile",
    });
  }
});

module.exports = router;
