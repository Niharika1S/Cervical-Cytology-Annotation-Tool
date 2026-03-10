// const express = require("express");
// const mongoose = require("mongoose");
// const cors = require("cors");

// const app = express();
// app.use(cors());
// app.use(express.json());

// // Connect to MongoDB
// mongoose.connect("mongodb://127.0.0.1:27017/cervicalDB");

// const annotationSchema = new mongoose.Schema({
//   imageName: String,
//   annotations: Array // stores { points: [], color: "", label: "" }
// });

// const Annotation = mongoose.model("Annotation", annotationSchema);

// // Save annotations
// app.post("/annotations", async (req, res) => {
//   try {
//     const annotation = new Annotation(req.body);
//     await annotation.save();
//     res.status(200).send("Saved successfully");
//   } catch (err) {
//     res.status(500).send(err.message);
//   }
// });

// // Get all annotations
// app.get("/annotations", async (req, res) => {
//   const data = await Annotation.find();
//   res.json(data);
// });

// app.listen(5000, () => console.log("Server running on port 5000"));


// const express = require("express");
// const mongoose = require("mongoose");
// const cors = require("cors");
// const fs = require("fs"); // Import File System module
// const path = require("path"); // Import Path module

// const app = express();
// app.use(cors());
// app.use(express.json());

// // Ensure the directory for XMLs exists
// const xmlDirectory = path.join(__dirname, "xml_annotations");
// if (!fs.existsSync(xmlDirectory)){
//     fs.mkdirSync(xmlDirectory);
// }

// // Connect to MongoDB (Existing)
// mongoose.connect("mongodb://127.0.0.1:27017/cervicalDB");

// const annotationSchema = new mongoose.Schema({
//   imageName: String,
//   annotations: Array 
// });

// const Annotation = mongoose.model("Annotation", annotationSchema);

// // Existing Mongo Save
// app.post("/annotations", async (req, res) => {
//   try {
//     const annotation = new Annotation(req.body);
//     await annotation.save();
//     res.status(200).send("Saved to DB successfully");
//   } catch (err) {
//     res.status(500).send(err.message);
//   }
// });

// // --- NEW ENDPOINT: SAVE XML LOCALLY ---
// app.post("/save-xml", (req, res) => {
//   const { imageName, width, height, annotations } = req.body;

//   if (!imageName || !annotations) {
//     return res.status(400).send("Missing data");
//   }

//   // 1. Construct XML String (Pascal VOC Format)
//   let xmlContent = `
// <annotation>
//     <folder>images</folder>
//     <filename>${imageName}</filename>
//     <path>${imageName}</path>
//     <source>
//         <database>Unknown</database>
//     </source>
//     <size>
//         <width>${width}</width>
//         <height>${height}</height>
//         <depth>3</depth>
//     </size>
//     <segmented>0</segmented>`;

//   // 2. Add Objects (Polygons)
//   annotations.forEach((ann) => {
//     xmlContent += `
//     <object>
//         <name>${ann.label}</name>
//         <pose>Unspecified</pose>
//         <truncated>0</truncated>
//         <difficult>0</difficult>
//         <polygon>`;
    
//     // Convert [x1, y1, x2, y2] array to XML tags
//     for (let i = 0; i < ann.points.length; i += 2) {
//         // XML usually expects <x1>, <y1>, <x2>, <y2>... or <pt><x>..</x><y>..</y></pt>
//         // Here we generate sequential tags: <x1>val</x1><y1>val</y1>
//         let index = (i / 2) + 1;
//         xmlContent += `
//             <x${index}>${Math.round(ann.points[i])}</x${index}>
//             <y${index}>${Math.round(ann.points[i+1])}</y${index}>`;
//     }

//     xmlContent += `
//         </polygon>
//     </object>`;
//   });

//   xmlContent += `
// </annotation>`;

//   // 3. Write to File
//   // Remove file extension from image name to use for xml name
//   const fileNameNoExt = imageName.split('.').slice(0, -1).join('.');
//   const filePath = path.join(xmlDirectory, `${fileNameNoExt}.xml`);

//   fs.writeFile(filePath, xmlContent, (err) => {
//     if (err) {
//       console.error(err);
//       return res.status(500).send("Error writing file");
//     }
//     res.send(`XML Saved locally at: ${filePath}`);
//   });
// });

// app.listen(5000, () => console.log("Server running on port 5000"));




// server.js
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(cors());

// Increase limit for large image uploads
app.use(express.json({ limit: '200mb' }));
app.use(express.urlencoded({ limit: '200mb', extended: true }));

// --- 1. SETUP LOCAL FOLDERS ---
const xmlDirectory = path.join(__dirname, "xml_annotations");
const imgDirectory = path.join(__dirname, "annotated_images");

if (!fs.existsSync(xmlDirectory)) fs.mkdirSync(xmlDirectory);
if (!fs.existsSync(imgDirectory)) fs.mkdirSync(imgDirectory);

// --- 2. CONNECT TO MONGODB ---
mongoose.connect("mongodb://127.0.0.1:27017/cervicalDB")
  .then(() => console.log("✅ MongoDB Connected"))
  .catch(err => console.log("❌ MongoDB Error:", err));

// --- 3. MONGO SCHEMA ---
const annotationSchema = new mongoose.Schema({
  imageName: String,
  xmlPath: String,    
  imagePath: String,  
  width: Number,
  height: Number,
  createdAt: { type: Date, default: Date.now }
});

const Annotation = mongoose.model("Annotation", annotationSchema);

// --- HELPER: GENERATE XML STRING ---
const createXMLString = (filename, width, height, polygons) => {
  let xml = `<?xml version="1.0" ?>\n<annotation>\n`;
  xml += `  <filename>${filename}</filename>\n`;
  xml += `  <size>\n    <width>${width}</width>\n    <height>${height}</height>\n    <depth>3</depth>\n  </size>\n`;

  polygons.forEach((poly, index) => {
    xml += `  <object>\n`;
    xml += `    <name>${poly.label}</name>\n`;
    xml += `    <id>${index}</id>\n`;
    xml += `    <polygon>\n`;
    // Konva stores points as [x1, y1, x2, y2...], we need to pair them
    for (let i = 0; i < poly.points.length; i += 2) {
      xml += `      <pt>\n        <x>${Math.round(poly.points[i])}</x>\n        <y>${Math.round(poly.points[i+1])}</y>\n      </pt>\n`;
    }
    xml += `    </polygon>\n`;
    xml += `  </object>\n`;
  });

  xml += `</annotation>`;
  return xml;
};

// --- ROUTE A: SAVE XML LOCALLY ---
app.post("/save-xml", (req, res) => {
  try {
    const { imageName, width, height, annotations } = req.body;
    
    // Create the XML content
    const xmlContent = createXMLString(imageName, width, height, annotations);
    
    // Determine file name (replace extension with .xml)
    const fileNameNoExt = imageName.split('.').slice(0, -1).join('.');
    const fileName = `${fileNameNoExt}.xml`;
    const filePath = path.join(xmlDirectory, fileName);

    // Write file
    fs.writeFile(filePath, xmlContent, (err) => {
      if (err) {
        console.error("XML Write Error:", err);
        return res.status(500).json({ success: false, message: "Failed to write XML" });
      }
      console.log(`Saved XML: ${filePath}`);
      res.json({ success: true, path: filePath });
    });

  } catch (error) {
    console.error("Server XML Error:", error);
    res.status(500).send(error.message);
  }
});

// --- ROUTE B: SAVE IMAGE LOCALLY ---
app.post("/save-image", (req, res) => {
  try {
    const { imageName, imageData } = req.body;
    
    // Remove header (data:image/jpeg;base64,)
    const base64Data = imageData.replace(/^data:image\/\w+;base64,/, "");
    
    const fileNameNoExt = imageName.split('.').slice(0, -1).join('.');
    const fileName = `${fileNameNoExt}_annotated.jpg`;
    const filePath = path.join(imgDirectory, fileName);

    const buffer = Buffer.from(base64Data, 'base64');

    fs.writeFile(filePath, buffer, (err) => {
      if (err) {
          console.error("Image Write Error:", err);
          return res.status(500).json({ success: false, message: "Error writing Image" });
      }
      console.log(`Saved Image: ${filePath}`);
      res.json({ success: true, path: filePath });
    });
  } catch (error) {
    console.error("Server Image Error:", error);
    res.status(500).send(error.message);
  }
});

// --- ROUTE C: SAVE ADDRESSES TO DB ---
app.post("/save-db", async (req, res) => {
  try {
    const { imageName, xmlPath, imagePath } = req.body;
    
    const newRecord = new Annotation({
      imageName,
      xmlPath,
      imagePath
    });

    await newRecord.save();
    console.log("✅ DB Record Saved ID:", newRecord._id);
    res.status(200).json({ success: true, id: newRecord._id });
  } catch (err) {
    console.error("DB Error:", err);
    res.status(500).send(err.message);
  }
});

app.listen(5000, () => console.log("🚀 Server running on port 5000"));
