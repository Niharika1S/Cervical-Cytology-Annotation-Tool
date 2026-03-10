import React, { useState } from "react";
import { Stage, Layer, Line, Image as KonvaImage } from "react-konva";
import useImage from "use-image";
import axios from "axios";

const AnnotationApp = () => {
  const [imageURL, setImageURL] = useState(null);
  const [lines, setLines] = useState([]);
  const [currentLine, setCurrentLine] = useState([]);
  const [color, setColor] = useState("red");
  const [label, setLabel] = useState("Normal");

  const [image] = useImage(imageURL);

  const handleMouseDown = (e) => {
    const pos = e.target.getStage().getPointerPosition();
    setCurrentLine([...currentLine, pos.x, pos.y]);
  };

  const handleMouseUp = () => {
    if (currentLine.length > 0) {
      setLines([...lines, { points: currentLine, color, label }]);
      setCurrentLine([]);
    }
  };

  const handleSave = () => {
    axios
      .post("http://localhost:5000/annotations", {
        imageName: imageURL,
        annotations: lines,
      })
      .then(() => alert("Annotations saved!"))
      .catch((err) => console.error(err));
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) setImageURL(URL.createObjectURL(file));
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>Cervical Cell Annotation</h2>
      <input type="file" onChange={handleImageUpload} />
      <br />
      <label>Choose Color:</label>
      <select value={color} onChange={(e) => setColor(e.target.value)}>
        <option value="red">Red</option>
        <option value="green">Green</option>
        <option value="blue">Blue</option>
        <option value="yellow">Yellow</option>
        <option value="purple">Purple</option>
        <option value="orange">Orange</option>
        <option value="cyan">Cyan</option>
      </select>
      <br />
      <label>Choose Label:</label>
      <select value={label} onChange={(e) => setLabel(e.target.value)}>
        <option value="Normal">Normal</option>
        <option value="CIN1">CIN1</option>
        <option value="CIN2">CIN2</option>
        <option value="CIN3">CIN3</option>
        <option value="Cancer">Cancer</option>
      </select>

      {imageURL && (
        <div>
          <Stage
            width={800}
            height={600}
            onMouseDown={handleMouseDown}
            onMouseUp={handleMouseUp}
            style={{ border: "1px solid black", marginTop: "10px" }}
          >
            <Layer>
              <KonvaImage image={image} />
              {lines.map((line, i) => (
                <Line
                  key={i}
                  points={line.points}
                  stroke={line.color}
                  strokeWidth={2}
                  closed
                />
              ))}
              {currentLine.length > 0 && (
                <Line
                  points={currentLine}
                  stroke={color}
                  strokeWidth={2}
                  closed={false}
                />
              )}
            </Layer>
          </Stage>
          <button onClick={handleSave} style={{ marginTop: "10px" }}>
            Save Annotations
          </button>
        </div>
      )}
    </div>
  );
};

export default AnnotationApp;
