const multer = require("multer");
const path = require("path");

const storage = multer.diskStorage({

    destination: function (req, file, cb) {
        cb(null, "public/images");
    },

    filename: function (req, file, cb) {

    cb(null, file.originalname);

}

});

const fileFilter = (req, file, cb) => {

    const allowedTypes = /jpg|jpeg|png|webp/;

    const ext = path.extname(file.originalname).toLowerCase();

    if (allowedTypes.test(ext)) {

        cb(null, true);

    } else {

        cb(new Error("Only JPG, JPEG, PNG and WEBP images are allowed"));

    }

};

const upload = multer({
    storage,
    fileFilter
});

module.exports = upload;