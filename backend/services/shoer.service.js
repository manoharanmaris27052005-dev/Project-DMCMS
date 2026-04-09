const ffmpeg = require("fluent-ffmpeg");
const ffmpegPath = require("ffmpeg-static");
const sharp = require("sharp");
const path = require("path");

ffmpeg.setFfmpegPath(ffmpegPath);

exports.createShort = async (imagePath, outputPath) => {

const tempImage =
path.join(
path.dirname(imagePath),
`temp_${Date.now()}.jpg`
);


// Convert to JPG
await sharp(imagePath)
  .jpeg()
  .toFile(tempImage);


return new Promise((resolve, reject) => {

ffmpeg()
  .input(tempImage)
  .loop(8)
  .size("1080x1920")
  .outputOptions([
    "-pix_fmt yuv420p",
    "-c:v libx264"
  ])
  .save(outputPath)
  .on("end", () => {

      console.log("Short Created Successfully");
      resolve();

  })
  .on("error", reject);

});

};