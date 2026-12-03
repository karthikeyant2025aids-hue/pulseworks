import multer from 'multer';
const storage=multer.memoryStorage();

const fileFilter = (req, file,cb) => {
    if(file.minetype.startsWith("image/")) {
        cd(null,true);
    }
    else{
        cb(new Error("Only image files are allowed!"),false);

    }
};

const upload=multer({storage, fileFilter,limits:{
    fileSize: 5 * 1024 * 1024,

},
});
export dedault upload;