import multer from "multer";

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "public/uploads/"),
  filename: (req, file, cb) => {
    const ext = file.originalname.split(".").pop();
    cb(null, "user-" + Date.now() + "." + ext);
  }
});

export const upload = multer({ storage });