const express = require("express")
const mongoose = require("mongoose")
const { protect } = require("../middlewares/authMiddleware.js")
const upload = require("../middlewares/uploadMiddleware.js");

const {
    registerUser, 
    loginUser, 
    getUserInfo,
} = require("../controller/authController.js");

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/getUser", protect, getUserInfo);
const imageBucket = () => new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
    bucketName: "profileImages",
})

router.post("/upload-image", upload.single("image"), async (req, res, next) => {
    if (!req.file) {
        return res.status(400).json({message: "No file uploaded"})
    }

    try {
        const stream = imageBucket().openUploadStream(req.file.originalname, {
            metadata: { contentType: req.file.mimetype },
        })
        await new Promise((resolve, reject) => {
            stream.on("finish", resolve)
            stream.on("error", reject)
            stream.end(req.file.buffer)
        })

        const imageUrl = `${req.protocol}://${req.get("host")}/api/v1/auth/images/${stream.id}`
        res.status(200).json({ imageUrl })
    } catch (error) {
        next(error)
    }
})

router.get("/images/:id", async (req, res, next) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.sendStatus(404)
    }

    try {
        const id = new mongoose.Types.ObjectId(req.params.id)
        const bucket = imageBucket()
        const file = await bucket.find({ _id: id }).next()
        if (!file) return res.sendStatus(404)

        res.type(file.metadata?.contentType || "application/octet-stream")
        res.set("Cache-Control", "public, max-age=31536000, immutable")
        bucket.openDownloadStream(id).on("error", next).pipe(res)
    } catch (error) {
        next(error)
    }
})

module.exports = router
