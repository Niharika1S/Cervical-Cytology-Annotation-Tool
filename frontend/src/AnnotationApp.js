
// import React, { useState, useRef, useEffect, useCallback, useMemo } from "react";
// import { Stage, Layer, Line, Circle, Image as KonvaImage, Text, Group } from "react-konva";
// import useImage from "use-image";

// export default function AnnotationApp() {
//   const [imageSrc, setImageSrc] = useState(null);
//   const [polygons, setPolygons] = useState([]); 
//   const [currentPoints, setCurrentPoints] = useState([]); 
//   const [mousePos, setMousePos] = useState({ x: 0, y: 0 }); 
//   const [hoveredId, setHoveredId] = useState(null);
//   const [editingId, setEditingId] = useState(null);
//   const [isDrawingMode, setIsDrawingMode] = useState(false);

//   // --- ZOOM & PAN STATE ---
//   const [stageScale, setStageScale] = useState(1);
//   const [stagePos, setStagePos] = useState({ x: 0, y: 0 });

//   // --- DYNAMIC LABELS STATE ---
//   const [labelClasses, setLabelClasses] = useState([
//     { name: "Normal", color: "#2ecc71" },
//     { name: "SCC", color: "#e74c3c" }
//   ]);
//   const [selectedLabel, setSelectedLabel] = useState(labelClasses[0]);
//   const [newLabelName, setNewLabelName] = useState("");
//   const [newLabelColor, setNewLabelColor] = useState("#3498db");

//   const stageRef = useRef();
//   const [img] = useImage(imageSrc);

//   const handleUpload = (e) => {
//     if (e.target.files && e.target.files[0]) {
//       const url = URL.createObjectURL(e.target.files[0]);
//       setImageSrc(url);
//       setPolygons([]);
//       setCurrentPoints([]);
//       setStageScale(1);
//       setStagePos({ x: 0, y: 0 });
//     }
//   };

//   // --- DYNAMIC LABEL LOGIC ---
//   const addNewLabel = () => {
//     if (!newLabelName.trim()) return;
//     const exists = labelClasses.find(l => l.name.toLowerCase() === newLabelName.toLowerCase());
//     if (exists) return alert("Label already exists");
    
//     const newEntry = { name: newLabelName, color: newLabelColor };
//     setLabelClasses([...labelClasses, newEntry]);
//     setSelectedLabel(newEntry);
//     setNewLabelName("");
//   };

//   // --- ZOOM LOGIC ---
//   const handleWheel = (e) => {
//     e.evt.preventDefault();
//     const scaleBy = 1.1;
//     const stage = stageRef.current;
//     const oldScale = stage.scaleX();
//     const pointer = stage.getPointerPosition();

//     const mousePointTo = {
//       x: (pointer.x - stage.x()) / oldScale,
//       y: (pointer.y - stage.y()) / oldScale,
//     };

//     const newScale = e.evt.deltaY < 0 ? oldScale * scaleBy : oldScale / scaleBy;
//     setStageScale(newScale);
//     setStagePos({
//       x: pointer.x - mousePointTo.x * newScale,
//       y: pointer.y - mousePointTo.y * newScale,
//     });
//   };

//   const handleUndo = useCallback(() => {
//     setCurrentPoints((prev) => prev.slice(0, -2));
//   }, []);

//   const finishPolygon = useCallback(() => {
//     if (currentPoints.length >= 6) {
//       setPolygons((prev) => [
//         ...prev,
//         { 
//           id: Date.now(),
//           points: [...currentPoints], 
//           color: selectedLabel.color, 
//           label: selectedLabel.name,
//           type: selectedLabel.name,
//           textX: currentPoints[0],
//           textY: currentPoints[1] - 30,
//           fontSize: 14,
//           fontStyle: "bold"
//         },
//       ]);
//     }
//     setCurrentPoints([]);
//     setIsDrawingMode(false);
//   }, [currentPoints, selectedLabel]);

//   useEffect(() => {
//     const handleKey = (e) => {
//       if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
//       if (e.key.toLowerCase() === "n") {
//         if (isDrawingMode && currentPoints.length > 0) finishPolygon();
//         else { setIsDrawingMode((prev) => !prev); setEditingId(null); }
//       }
//       if (e.key === "Escape") { setCurrentPoints([]); setIsDrawingMode(false); setEditingId(null); }
//       if ((e.ctrlKey || e.metaKey) && e.key === "z") { e.preventDefault(); handleUndo(); }
//     };
//     window.addEventListener("keydown", handleKey);
//     return () => window.removeEventListener("keydown", handleKey);
//   }, [finishPolygon, isDrawingMode, currentPoints, handleUndo]);

//   const handleMouseDown = (e) => {
//     const stage = stageRef.current;
//     const pointer = stage.getPointerPosition();
//     const localPos = {
//       x: (pointer.x - stage.x()) / stage.scaleX(),
//       y: (pointer.y - stage.y()) / stage.scaleY(),
//     };

//     if (isDrawingMode) {
//       const dist = currentPoints.length >= 6 ? Math.sqrt(Math.pow(currentPoints[0] - localPos.x, 2) + Math.pow(currentPoints[1] - localPos.y, 2)) : 100;
//       if (dist < 15 / stageScale) finishPolygon();
//       else setCurrentPoints((prev) => [...prev, localPos.x, localPos.y]);
//       return;
//     }

//     if (hoveredId) setEditingId(hoveredId);
//     else setEditingId(null);
//   };

//   const handleMouseMove = (e) => {
//     const stage = stageRef.current;
//     const pointer = stage.getPointerPosition();
//     if (!pointer) return;
//     setMousePos({
//       x: (pointer.x - stage.x()) / stage.scaleX(),
//       y: (pointer.y - stage.y()) / stage.scaleY(),
//     });
//   };

//   const updatePolygon = (id, updates) => {
//     setPolygons((prev) => prev.map(p => p.id === id ? { ...p, ...updates } : p));
//   };

//   return (
//     <div style={{ display: "flex", height: "100vh", backgroundColor: "#f0f2f5", fontFamily: 'sans-serif', overflow: "hidden" }}>
      
//       {/* SIDEBAR */}
//       <div style={{ width: "350px", padding: "20px", backgroundColor: "#fff", borderRight: "1px solid #d1d1d1", zIndex: 10, display: "flex", flexDirection: "column" }}>
//         <h2 style={{ fontSize: "1.2rem", color: "#333", marginBottom: "20px", fontWeight: "700" }}>Cell Annotation</h2>
        
//         {/* 1. UPLOAD */}
//         <div style={{ marginBottom: "20px" }}>
//           <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600', fontSize: '0.8rem' }}>1. Upload Image</label>
//           <input type="file" onChange={handleUpload} style={{ fontSize: "0.8rem", width: "100%" }} />
//         </div>

//         {/* 2. DYNAMIC LABEL CREATOR */}
//         <div style={{ padding: "10px", background: "#f8f9fa", borderRadius: "8px", border: "1px solid #eee", marginBottom: "20px" }}>
//             <span style={{ fontSize: "0.75rem", fontWeight: "bold", color: "#666" }}>CREATE NEW CLASS</span>
//             <div style={{ display: "flex", gap: "5px", marginTop: "5px" }}>
//                 <input type="text" placeholder="Name" value={newLabelName} onChange={(e) => setNewLabelName(e.target.value)} style={{ flex: 1, padding: "4px", fontSize: "0.8rem" }} />
//                 <input type="color" value={newLabelColor} onChange={(e) => setNewLabelColor(e.target.value)} style={{ width: "30px", border: "none", cursor: "pointer" }} />
//                 <button onClick={addNewLabel} style={{ background: "#333", color: "#fff", border: "none", padding: "0 10px", borderRadius: "4px", cursor: "pointer" }}>+</button>
//             </div>
//         </div>

//         {/* 3. CLASS SELECTOR */}
//         <div style={{ marginBottom: "20px" }}>
//           <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '0.8rem' }}>2. Select Label Type</label>
//           <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
//             {labelClasses.map((item) => (
//               <div 
//                 key={item.name} 
//                 onClick={() => setSelectedLabel(item)}
//                 style={{ 
//                   padding: "8px 12px", borderRadius: "6px", cursor: "pointer", fontSize: "0.8rem", border: `2px solid ${selectedLabel.name === item.name ? item.color : "#eee"}`,
//                   backgroundColor: selectedLabel.name === item.name ? `${item.color}15` : "#fff", display: "flex", alignItems: "center"
//                 }}
//               >
//                 <div style={{ width: "10px", height: "10px", borderRadius: "50%", backgroundColor: item.color, marginRight: "8px" }} />
//                 {item.name}
//               </div>
//             ))}
//           </div>
//         </div>

//         {/* 4. ANNOTATIONS LIST (EDITABLE HERE) */}
//         <div style={{ flex: 1, overflowY: "auto", borderTop: "1px solid #eee", paddingTop: "15px" }}>
//           <span style={{ fontWeight: "bold", fontSize: "0.9rem", color: "#555" }}>Annotations ({polygons.length})</span>
//           <div style={{ marginTop: "10px" }}>
//             {polygons.map((poly, idx) => (
//               <div 
//                 key={poly.id}
//                 onMouseEnter={() => setHoveredId(poly.id)}
//                 onMouseLeave={() => setHoveredId(null)}
//                 onClick={() => setEditingId(poly.id)}
//                 style={{ 
//                   padding: "10px", marginBottom: "8px", borderRadius: "4px", cursor: "pointer", fontSize: "0.85rem",
//                   borderLeft: `5px solid ${poly.color}`, backgroundColor: hoveredId === poly.id || editingId === poly.id ? "#f0f7ff" : "#fff",
//                   boxShadow: "0 1px 3px rgba(0,0,0,0.05)", display: "flex", flexDirection: "column", gap: "5px"
//                 }}
//               >
//                 <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
//                    <span style={{ fontWeight: "bold" }}>{idx + 1}.</span>
//                    {/* EDITABLE DROPDOWN IN SIDEBAR */}
//                    <select 
//                       value={poly.type} 
//                       onClick={(e) => e.stopPropagation()} 
//                       onChange={(e) => {
//                           const selectedClass = labelClasses.find(l => l.name === e.target.value);
//                           updatePolygon(poly.id, { type: e.target.value, label: e.target.value, color: selectedClass.color });
//                       }}
//                       style={{ fontSize: "0.8rem", padding: "2px", flex: 1, margin: "0 10px" }}
//                     >
//                       {labelClasses.map(l => <option key={l.name} value={l.name}>{l.name}</option>)}
//                     </select>
//                    <span onClick={(e) => { e.stopPropagation(); setPolygons(polygons.filter(p => p.id !== poly.id)); }} style={{ color: "#ff4d4f", fontSize: "0.8rem", fontWeight: "bold" }}>Delete</span>
//                 </div>
//               </div>
//             ))}
//           </div>
//         </div>
//       </div>

//       {/* CANVAS */}
//       <div style={{ flex: 1, display: "flex", justifyContent: "center", alignItems: "center", backgroundColor: "#2c3e50", position: "relative" }}>
        
//         <Stage
//           width={window.innerWidth - 350}
//           height={window.innerHeight}
//           onMouseDown={handleMouseDown}
//           onMouseMove={handleMouseMove}
//           onWheel={handleWheel}
//           scaleX={stageScale}
//           scaleY={stageScale}
//           x={stagePos.x}
//           y={stagePos.y}
//           draggable={!isDrawingMode}
//           onDragEnd={(e) => setStagePos({ x: e.target.x(), y: e.target.y() })}
//           ref={stageRef}
//           style={{ backgroundColor: "#000", cursor: isDrawingMode ? "crosshair" : "grab" }}
//         >
//           <Layer>
//             {img && <KonvaImage image={img} />}

//             {polygons.map((poly) => {
//               const isSelected = editingId === poly.id;
//               const isHovered = hoveredId === poly.id;
//               const active = isSelected || isHovered;
//               return (
//                 <Group key={poly.id} onMouseEnter={() => setHoveredId(poly.id)} onMouseLeave={() => setHoveredId(null)}>
//                   <Line
//                     points={poly.points}
//                     stroke={isSelected ? "white" : poly.color}
//                     strokeWidth={isSelected ? 4 / stageScale : 2 / stageScale}
//                     fill={active ? `${poly.color}88` : `${poly.color}33`}
//                     closed={true}
//                   />
//                   {active && Array.from({ length: poly.points.length / 2 }).map((_, i) => (
//                     <Circle key={i} x={poly.points[i * 2]} y={poly.points[i * 2 + 1]} radius={5 / stageScale} fill={poly.color} stroke="white" strokeWidth={1 / stageScale} />
//                   ))}
//                   {active && (
//                     <Text 
//                       x={poly.textX} y={poly.textY} 
//                       text={poly.label} fill="white" 
//                       fontSize={16 / stageScale} fontStyle="bold"
//                       draggable onDragEnd={(e) => updatePolygon(poly.id, { textX: e.target.x(), textY: e.target.y() })}
//                     />
//                   )}
//                 </Group>
//               );
//             })}

//             {currentPoints.length > 0 && (
//               <Group>
//                 <Line points={[...currentPoints, mousePos.x, mousePos.y]} stroke={selectedLabel.color} strokeWidth={2 / stageScale} dash={[5 / stageScale, 5 / stageScale]} />
//                 {Array.from({ length: currentPoints.length / 2 }).map((_, i) => (
//                   <Circle key={i} x={currentPoints[i * 2]} y={currentPoints[i * 2 + 1]} radius={6 / stageScale} fill="#fff" stroke={selectedLabel.color} strokeWidth={1 / stageScale} />
//                 ))}
//               </Group>
//             )}
//           </Layer>
//         </Stage>
//       </div>
//     </div>
//   );
// }


// import React, { useState, useRef, useEffect, useCallback } from "react";
// import { Stage, Layer, Line, Circle, Image as KonvaImage, Text, Group } from "react-konva";
// import useImage from "use-image";

// export default function AnnotationApp() {
//   const [imageSrc, setImageSrc] = useState(null);
//   const [imageName, setImageName] = useState(""); // STORE FILE NAME
  
//   const [polygons, setPolygons] = useState([]); 
//   const [currentPoints, setCurrentPoints] = useState([]); 
//   const [mousePos, setMousePos] = useState({ x: 0, y: 0 }); 
//   const [hoveredId, setHoveredId] = useState(null);
//   const [editingId, setEditingId] = useState(null);
//   const [isDrawingMode, setIsDrawingMode] = useState(false);

//   // --- ZOOM & PAN STATE ---
//   const [stageScale, setStageScale] = useState(1);
//   const [stagePos, setStagePos] = useState({ x: 0, y: 0 });

//   // --- DYNAMIC LABELS STATE ---
//   const [labelClasses, setLabelClasses] = useState([
//     { name: "Normal", color: "#2ecc71" },
//     { name: "SCC", color: "#e74c3c" }
//   ]);
//   const [selectedLabel, setSelectedLabel] = useState(labelClasses[0]);
//   const [newLabelName, setNewLabelName] = useState("");
//   const [newLabelColor, setNewLabelColor] = useState("#3498db");

//   const stageRef = useRef();
//   const [img] = useImage(imageSrc); // img object contains width and height

//   const handleUpload = (e) => {
//     if (e.target.files && e.target.files[0]) {
//       const file = e.target.files[0];
//       const url = URL.createObjectURL(file);
//       setImageSrc(url);
//       setImageName(file.name); // SAVE NAME
//       setPolygons([]);
//       setCurrentPoints([]);
//       setStageScale(1);
//       setStagePos({ x: 0, y: 0 });
//     }
//   };

//   // --- SAVE TO XML FUNCTION ---
//   const handleSaveXml = async () => {
//     if (!img || polygons.length === 0) {
//       alert("No image or annotations to save.");
//       return;
//     }

//     const payload = {
//       imageName: imageName,
//       width: img.width,  // Get real dimensions from loaded image
//       height: img.height,
//       annotations: polygons
//     };

//     try {
//       const response = await fetch("http://localhost:5000/save-xml", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload),
//       });

//       if (response.ok) {
//         const msg = await response.text();
//         alert(msg); // Success message
//       } else {
//         alert("Failed to save XML.");
//       }
//     } catch (error) {
//       console.error("Error saving XML:", error);
//       alert("Server error.");
//     }
//   };

//   // --- DYNAMIC LABEL LOGIC ---
//   const addNewLabel = () => {
//     if (!newLabelName.trim()) return;
//     const exists = labelClasses.find(l => l.name.toLowerCase() === newLabelName.toLowerCase());
//     if (exists) return alert("Label already exists");
    
//     const newEntry = { name: newLabelName, color: newLabelColor };
//     setLabelClasses([...labelClasses, newEntry]);
//     setSelectedLabel(newEntry);
//     setNewLabelName("");
//   };

//   // --- ZOOM LOGIC ---
//   const handleWheel = (e) => {
//     e.evt.preventDefault();
//     const scaleBy = 1.1;
//     const stage = stageRef.current;
//     const oldScale = stage.scaleX();
//     const pointer = stage.getPointerPosition();

//     const mousePointTo = {
//       x: (pointer.x - stage.x()) / oldScale,
//       y: (pointer.y - stage.y()) / oldScale,
//     };

//     const newScale = e.evt.deltaY < 0 ? oldScale * scaleBy : oldScale / scaleBy;
//     setStageScale(newScale);
//     setStagePos({
//       x: pointer.x - mousePointTo.x * newScale,
//       y: pointer.y - mousePointTo.y * newScale,
//     });
//   };

//   const handleUndo = useCallback(() => {
//     setCurrentPoints((prev) => prev.slice(0, -2));
//   }, []);

//   const finishPolygon = useCallback(() => {
//     if (currentPoints.length >= 6) {
//       setPolygons((prev) => [
//         ...prev,
//         { 
//           id: Date.now(),
//           points: [...currentPoints], 
//           color: selectedLabel.color, 
//           label: selectedLabel.name,
//           type: selectedLabel.name,
//           textX: currentPoints[0],
//           textY: currentPoints[1] - 30,
//           fontSize: 14,
//           fontStyle: "bold"
//         },
//       ]);
//     }
//     setCurrentPoints([]);
//     setIsDrawingMode(false);
//   }, [currentPoints, selectedLabel]);

//   useEffect(() => {
//     const handleKey = (e) => {
//       if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
//       if (e.key.toLowerCase() === "n") {
//         if (isDrawingMode && currentPoints.length > 0) finishPolygon();
//         else { setIsDrawingMode((prev) => !prev); setEditingId(null); }
//       }
//       if (e.key === "Escape") { setCurrentPoints([]); setIsDrawingMode(false); setEditingId(null); }
//       if ((e.ctrlKey || e.metaKey) && e.key === "z") { e.preventDefault(); handleUndo(); }
//     };
//     window.addEventListener("keydown", handleKey);
//     return () => window.removeEventListener("keydown", handleKey);
//   }, [finishPolygon, isDrawingMode, currentPoints, handleUndo]);

//   const handleMouseDown = (e) => {
//     const stage = stageRef.current;
//     const pointer = stage.getPointerPosition();
//     const localPos = {
//       x: (pointer.x - stage.x()) / stage.scaleX(),
//       y: (pointer.y - stage.y()) / stage.scaleY(),
//     };

//     if (isDrawingMode) {
//       const dist = currentPoints.length >= 6 ? Math.sqrt(Math.pow(currentPoints[0] - localPos.x, 2) + Math.pow(currentPoints[1] - localPos.y, 2)) : 100;
//       if (dist < 15 / stageScale) finishPolygon();
//       else setCurrentPoints((prev) => [...prev, localPos.x, localPos.y]);
//       return;
//     }

//     if (hoveredId) setEditingId(hoveredId);
//     else setEditingId(null);
//   };

//   const handleMouseMove = (e) => {
//     const stage = stageRef.current;
//     const pointer = stage.getPointerPosition();
//     if (!pointer) return;
//     setMousePos({
//       x: (pointer.x - stage.x()) / stage.scaleX(),
//       y: (pointer.y - stage.y()) / stage.scaleY(),
//     });
//   };

//   const updatePolygon = (id, updates) => {
//     setPolygons((prev) => prev.map(p => p.id === id ? { ...p, ...updates } : p));
//   };

//   return (
//     <div style={{ display: "flex", height: "100vh", backgroundColor: "#f0f2f5", fontFamily: 'sans-serif', overflow: "hidden" }}>
      
//       {/* SIDEBAR */}
//       <div style={{ width: "350px", padding: "20px", backgroundColor: "#fff", borderRight: "1px solid #d1d1d1", zIndex: 10, display: "flex", flexDirection: "column" }}>
//         <h2 style={{ fontSize: "1.2rem", color: "#333", marginBottom: "20px", fontWeight: "700" }}>Cell Annotation</h2>
        
//         {/* 1. UPLOAD */}
//         <div style={{ marginBottom: "20px" }}>
//           <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600', fontSize: '0.8rem' }}>1. Upload Image</label>
//           <input type="file" onChange={handleUpload} style={{ fontSize: "0.8rem", width: "100%" }} />
//         </div>

//         {/* 2. DYNAMIC LABEL CREATOR */}
//         <div style={{ padding: "10px", background: "#f8f9fa", borderRadius: "8px", border: "1px solid #eee", marginBottom: "20px" }}>
//             <span style={{ fontSize: "0.75rem", fontWeight: "bold", color: "#666" }}>CREATE NEW CLASS</span>
//             <div style={{ display: "flex", gap: "5px", marginTop: "5px" }}>
//                 <input type="text" placeholder="Name" value={newLabelName} onChange={(e) => setNewLabelName(e.target.value)} style={{ flex: 1, padding: "4px", fontSize: "0.8rem" }} />
//                 <input type="color" value={newLabelColor} onChange={(e) => setNewLabelColor(e.target.value)} style={{ width: "30px", border: "none", cursor: "pointer" }} />
//                 <button onClick={addNewLabel} style={{ background: "#333", color: "#fff", border: "none", padding: "0 10px", borderRadius: "4px", cursor: "pointer" }}>+</button>
//             </div>
//         </div>

//         {/* 3. CLASS SELECTOR */}
//         <div style={{ marginBottom: "20px" }}>
//           <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '0.8rem' }}>2. Select Label Type</label>
//           <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
//             {labelClasses.map((item) => (
//               <div 
//                 key={item.name} 
//                 onClick={() => setSelectedLabel(item)}
//                 style={{ 
//                   padding: "8px 12px", borderRadius: "6px", cursor: "pointer", fontSize: "0.8rem", border: `2px solid ${selectedLabel.name === item.name ? item.color : "#eee"}`,
//                   backgroundColor: selectedLabel.name === item.name ? `${item.color}15` : "#fff", display: "flex", alignItems: "center"
//                 }}
//               >
//                 <div style={{ width: "10px", height: "10px", borderRadius: "50%", backgroundColor: item.color, marginRight: "8px" }} />
//                 {item.name}
//               </div>
//             ))}
//           </div>
//         </div>

//         {/* SAVE BUTTON */}
//         <button 
//             onClick={handleSaveXml}
//             style={{ 
//                 marginBottom: "20px", padding: "12px", backgroundColor: "#2980b9", color: "white", 
//                 border: "none", borderRadius: "5px", cursor: "pointer", fontWeight: "bold" 
//             }}
//         >
//             SAVE XML LOCALLY
//         </button>

//         {/* 4. ANNOTATIONS LIST (EDITABLE HERE) */}
//         <div style={{ flex: 1, overflowY: "auto", borderTop: "1px solid #eee", paddingTop: "15px" }}>
//           <span style={{ fontWeight: "bold", fontSize: "0.9rem", color: "#555" }}>Annotations ({polygons.length})</span>
//           <div style={{ marginTop: "10px" }}>
//             {polygons.map((poly, idx) => (
//               <div 
//                 key={poly.id}
//                 onMouseEnter={() => setHoveredId(poly.id)}
//                 onMouseLeave={() => setHoveredId(null)}
//                 onClick={() => setEditingId(poly.id)}
//                 style={{ 
//                   padding: "10px", marginBottom: "8px", borderRadius: "4px", cursor: "pointer", fontSize: "0.85rem",
//                   borderLeft: `5px solid ${poly.color}`, backgroundColor: hoveredId === poly.id || editingId === poly.id ? "#f0f7ff" : "#fff",
//                   boxShadow: "0 1px 3px rgba(0,0,0,0.05)", display: "flex", flexDirection: "column", gap: "5px"
//                 }}
//               >
//                 <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
//                    <span style={{ fontWeight: "bold" }}>{idx + 1}.</span>
//                    {/* EDITABLE DROPDOWN IN SIDEBAR */}
//                    <select 
//                       value={poly.type} 
//                       onClick={(e) => e.stopPropagation()} 
//                       onChange={(e) => {
//                           const selectedClass = labelClasses.find(l => l.name === e.target.value);
//                           updatePolygon(poly.id, { type: e.target.value, label: e.target.value, color: selectedClass.color });
//                       }}
//                       style={{ fontSize: "0.8rem", padding: "2px", flex: 1, margin: "0 10px" }}
//                     >
//                       {labelClasses.map(l => <option key={l.name} value={l.name}>{l.name}</option>)}
//                     </select>
//                    <span onClick={(e) => { e.stopPropagation(); setPolygons(polygons.filter(p => p.id !== poly.id)); }} style={{ color: "#ff4d4f", fontSize: "0.8rem", fontWeight: "bold" }}>Delete</span>
//                 </div>
//               </div>
//             ))}
//           </div>
//         </div>
//       </div>

//       {/* CANVAS */}
//       <div style={{ flex: 1, display: "flex", justifyContent: "center", alignItems: "center", backgroundColor: "#2c3e50", position: "relative" }}>
        
//         <Stage
//           width={window.innerWidth - 350}
//           height={window.innerHeight}
//           onMouseDown={handleMouseDown}
//           onMouseMove={handleMouseMove}
//           onWheel={handleWheel}
//           scaleX={stageScale}
//           scaleY={stageScale}
//           x={stagePos.x}
//           y={stagePos.y}
//           draggable={!isDrawingMode}
//           onDragEnd={(e) => setStagePos({ x: e.target.x(), y: e.target.y() })}
//           ref={stageRef}
//           style={{ backgroundColor: "#000", cursor: isDrawingMode ? "crosshair" : "grab" }}
//         >
//           <Layer>
//             {img && <KonvaImage image={img} />}

//             {polygons.map((poly) => {
//               const isSelected = editingId === poly.id;
//               const isHovered = hoveredId === poly.id;
//               const active = isSelected || isHovered;
//               return (
//                 <Group key={poly.id} onMouseEnter={() => setHoveredId(poly.id)} onMouseLeave={() => setHoveredId(null)}>
//                   <Line
//                     points={poly.points}
//                     stroke={isSelected ? "white" : poly.color}
//                     strokeWidth={isSelected ? 4 / stageScale : 2 / stageScale}
//                     fill={active ? `${poly.color}88` : `${poly.color}33`}
//                     closed={true}
//                   />
//                   {active && Array.from({ length: poly.points.length / 2 }).map((_, i) => (
//                     <Circle key={i} x={poly.points[i * 2]} y={poly.points[i * 2 + 1]} radius={5 / stageScale} fill={poly.color} stroke="white" strokeWidth={1 / stageScale} />
//                   ))}
//                   {active && (
//                     <Text 
//                       x={poly.textX} y={poly.textY} 
//                       text={poly.label} fill="white" 
//                       fontSize={16 / stageScale} fontStyle="bold"
//                       draggable onDragEnd={(e) => updatePolygon(poly.id, { textX: e.target.x(), textY: e.target.y() })}
//                     />
//                   )}
//                 </Group>
//               );
//             })}

//             {currentPoints.length > 0 && (
//               <Group>
//                 <Line points={[...currentPoints, mousePos.x, mousePos.y]} stroke={selectedLabel.color} strokeWidth={2 / stageScale} dash={[5 / stageScale, 5 / stageScale]} />
//                 {Array.from({ length: currentPoints.length / 2 }).map((_, i) => (
//                   <Circle key={i} x={currentPoints[i * 2]} y={currentPoints[i * 2 + 1]} radius={6 / stageScale} fill="#fff" stroke={selectedLabel.color} strokeWidth={1 / stageScale} />
//                 ))}
//               </Group>
//             )}
//           </Layer>
//         </Stage>
//       </div>
//     </div>
//   );
// }








// import React, { useState, useRef, useEffect, useCallback } from "react";
// import { Stage, Layer, Line, Circle, Image as KonvaImage, Text, Group } from "react-konva";
// import useImage from "use-image";

// export default function AnnotationApp() {
//   const [imageSrc, setImageSrc] = useState(null);
//   const [imageName, setImageName] = useState(""); 
  
//   const [polygons, setPolygons] = useState([]); 
//   const [currentPoints, setCurrentPoints] = useState([]); 
//   const [mousePos, setMousePos] = useState({ x: 0, y: 0 }); 
//   const [hoveredId, setHoveredId] = useState(null);
//   const [editingId, setEditingId] = useState(null);
//   const [isDrawingMode, setIsDrawingMode] = useState(false);

//   // --- ZOOM & PAN STATE ---
//   const [stageScale, setStageScale] = useState(1);
//   const [stagePos, setStagePos] = useState({ x: 0, y: 0 });

//   // --- DYNAMIC LABELS STATE ---
//   const [labelClasses, setLabelClasses] = useState([
//     { name: "Normal", color: "#2ecc71" },
//     { name: "SCC", color: "#e74c3c" }
//   ]);
//   const [selectedLabel, setSelectedLabel] = useState(labelClasses[0]);
//   const [newLabelName, setNewLabelName] = useState("");
//   const [newLabelColor, setNewLabelColor] = useState("#3498db");

//   const stageRef = useRef();
//   const [img] = useImage(imageSrc);

//   const handleUpload = (e) => {
//     if (e.target.files && e.target.files[0]) {
//       const file = e.target.files[0];
//       const url = URL.createObjectURL(file);
//       setImageSrc(url);
//       setImageName(file.name);
//       setPolygons([]);
//       setCurrentPoints([]);
//       setStageScale(1);
//       setStagePos({ x: 0, y: 0 });
//     }
//   };

//   // --- FIXED SAVE FUNCTION ---
//   const handleSaveAll = async () => {
//     if (!img || polygons.length === 0) {
//       alert("No annotations to save.");
//       return;
//     }

//     const stage = stageRef.current;

//     // 1. PREPARE STAGE FOR FULL RESOLUTION CAPTURE
//     const oldScale = stage.scaleX();
//     const oldPos = stage.position();
//     const oldWidth = stage.width();
//     const oldHeight = stage.height();

//     // Set stage to match the actual image size to avoid cropping
//     stage.width(img.width);
//     stage.height(img.height);
//     stage.scale({ x: 1, y: 1 });
//     stage.position({ x: 0, y: 0 });
    
//     // Force redraw to update
//     stage.batchDraw();

//     // 2. GENERATE IMAGE DATA
//     // Using JPEG + 0.9 quality drastically reduces size vs PNG
//     // pixelRatio: 1 is usually sufficient for full-size images
//     const dataURL = stage.toDataURL({ 
//         pixelRatio: 1, 
//         mimeType: "image/jpeg", 
//         quality: 0.9 
//     }); 

//     // 3. RESTORE USER VIEW
//     stage.width(oldWidth);
//     stage.height(oldHeight);
//     stage.scale({ x: oldScale, y: oldScale });
//     stage.position(oldPos);
//     stage.batchDraw();

//     // 4. PREPARE PAYLOADS
//     const xmlPayload = {
//       imageName: imageName,
//       width: img.width,
//       height: img.height,
//       annotations: polygons
//     };

//     const imagePayload = {
//       imageName: imageName,
//       imageData: dataURL
//     };

//     try {
//       // A. Save XML Locally
//       const xmlRes = await fetch("http://localhost:5000/save-xml", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(xmlPayload),
//       });
//       if(!xmlRes.ok) throw new Error("Failed to save XML");
//       const xmlData = await xmlRes.json();

//       // B. Save Image Locally
//       const imgRes = await fetch("http://localhost:5000/save-image", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(imagePayload),
//       });
//       if(!imgRes.ok) throw new Error("Failed to save Image");
//       const imgData = await imgRes.json();

//       // C. Save Addresses to MongoDB
//       if (xmlData.success && imgData.success) {
//         const dbPayload = {
//             imageName: imageName,
//             xmlPath: xmlData.path,
//             imagePath: imgData.path
//         };

//         const dbRes = await fetch("http://localhost:5000/save-db", {
//             method: "POST",
//             headers: { "Content-Type": "application/json" },
//             body: JSON.stringify(dbPayload),
//         });

//         if (dbRes.ok) {
//             alert(`✅ Saved Successfully!`);
//         } else {
//             alert("Files saved, but DB update failed.");
//         }
//       } 

//     } catch (error) {
//       console.error("Error saving:", error);
//       alert(`Server error: ${error.message}`);
//     }
//   };

//   // --- DYNAMIC LABEL LOGIC ---
//   const addNewLabel = () => {
//     if (!newLabelName.trim()) return;
//     const exists = labelClasses.find(l => l.name.toLowerCase() === newLabelName.toLowerCase());
//     if (exists) return alert("Label already exists");
    
//     const newEntry = { name: newLabelName, color: newLabelColor };
//     setLabelClasses([...labelClasses, newEntry]);
//     setSelectedLabel(newEntry);
//     setNewLabelName("");
//   };

//   // --- ZOOM LOGIC ---
//   const handleWheel = (e) => {
//     e.evt.preventDefault();
//     const scaleBy = 1.1;
//     const stage = stageRef.current;
//     const oldScale = stage.scaleX();
//     const pointer = stage.getPointerPosition();

//     const mousePointTo = {
//       x: (pointer.x - stage.x()) / oldScale,
//       y: (pointer.y - stage.y()) / oldScale,
//     };

//     const newScale = e.evt.deltaY < 0 ? oldScale * scaleBy : oldScale / scaleBy;
//     setStageScale(newScale);
//     setStagePos({
//       x: pointer.x - mousePointTo.x * newScale,
//       y: pointer.y - mousePointTo.y * newScale,
//     });
//   };

//   const handleUndo = useCallback(() => {
//     setCurrentPoints((prev) => prev.slice(0, -2));
//   }, []);

//   const finishPolygon = useCallback(() => {
//     if (currentPoints.length >= 6) {
//       setPolygons((prev) => [
//         ...prev,
//         { 
//           id: Date.now(),
//           points: [...currentPoints], 
//           color: selectedLabel.color, 
//           label: selectedLabel.name,
//           type: selectedLabel.name,
//           textX: currentPoints[0],
//           textY: currentPoints[1] - 30,
//         },
//       ]);
//     }
//     setCurrentPoints([]);
//     setIsDrawingMode(false);
//   }, [currentPoints, selectedLabel]);

//   useEffect(() => {
//     const handleKey = (e) => {
//       if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
//       if (e.key.toLowerCase() === "n") {
//         if (isDrawingMode && currentPoints.length > 0) finishPolygon();
//         else { setIsDrawingMode((prev) => !prev); setEditingId(null); }
//       }
//       if (e.key === "Escape") { setCurrentPoints([]); setIsDrawingMode(false); setEditingId(null); }
//       if ((e.ctrlKey || e.metaKey) && e.key === "z") { e.preventDefault(); handleUndo(); }
//     };
//     window.addEventListener("keydown", handleKey);
//     return () => window.removeEventListener("keydown", handleKey);
//   }, [finishPolygon, isDrawingMode, currentPoints, handleUndo]);

//   const handleMouseDown = (e) => {
//     const stage = stageRef.current;
//     const pointer = stage.getPointerPosition();
//     const localPos = {
//       x: (pointer.x - stage.x()) / stage.scaleX(),
//       y: (pointer.y - stage.y()) / stage.scaleY(),
//     };

//     if (isDrawingMode) {
//       const dist = currentPoints.length >= 6 ? Math.sqrt(Math.pow(currentPoints[0] - localPos.x, 2) + Math.pow(currentPoints[1] - localPos.y, 2)) : 100;
//       if (dist < 15 / stageScale) finishPolygon();
//       else setCurrentPoints((prev) => [...prev, localPos.x, localPos.y]);
//       return;
//     }

//     if (hoveredId) setEditingId(hoveredId);
//     else setEditingId(null);
//   };

//   const handleMouseMove = (e) => {
//     const stage = stageRef.current;
//     const pointer = stage.getPointerPosition();
//     if (!pointer) return;
//     setMousePos({
//       x: (pointer.x - stage.x()) / stage.scaleX(),
//       y: (pointer.y - stage.y()) / stage.scaleY(),
//     });
//   };

//   const updatePolygon = (id, updates) => {
//     setPolygons((prev) => prev.map(p => p.id === id ? { ...p, ...updates } : p));
//   };

//   return (
//     <div style={{ display: "flex", height: "100vh", backgroundColor: "#f0f2f5", fontFamily: 'sans-serif', overflow: "hidden" }}>
      
//       {/* SIDEBAR */}
//       <div style={{ width: "350px", padding: "20px", backgroundColor: "#fff", borderRight: "1px solid #d1d1d1", zIndex: 10, display: "flex", flexDirection: "column" }}>
//         <h2 style={{ fontSize: "1.2rem", color: "#333", marginBottom: "20px", fontWeight: "700" }}>Cell Annotation</h2>
        
//         {/* 1. UPLOAD */}
//         <div style={{ marginBottom: "20px" }}>
//           <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600', fontSize: '0.8rem' }}>1. Upload Image</label>
//           <input type="file" onChange={handleUpload} style={{ fontSize: "0.8rem", width: "100%" }} />
//         </div>

//         {/* 2. DYNAMIC LABEL CREATOR */}
//         <div style={{ padding: "10px", background: "#f8f9fa", borderRadius: "8px", border: "1px solid #eee", marginBottom: "20px" }}>
//             <span style={{ fontSize: "0.75rem", fontWeight: "bold", color: "#666" }}>CREATE NEW CLASS</span>
//             <div style={{ display: "flex", gap: "5px", marginTop: "5px" }}>
//                 <input type="text" placeholder="Name" value={newLabelName} onChange={(e) => setNewLabelName(e.target.value)} style={{ flex: 1, padding: "4px", fontSize: "0.8rem" }} />
//                 <input type="color" value={newLabelColor} onChange={(e) => setNewLabelColor(e.target.value)} style={{ width: "30px", border: "none", cursor: "pointer" }} />
//                 <button onClick={addNewLabel} style={{ background: "#333", color: "#fff", border: "none", padding: "0 10px", borderRadius: "4px", cursor: "pointer" }}>+</button>
//             </div>
//         </div>

//         {/* 3. CLASS SELECTOR */}
//         <div style={{ marginBottom: "20px" }}>
//           <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '0.8rem' }}>2. Select Label Type</label>
//           <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
//             {labelClasses.map((item) => (
//               <div 
//                 key={item.name} 
//                 onClick={() => setSelectedLabel(item)}
//                 style={{ 
//                   padding: "8px 12px", borderRadius: "6px", cursor: "pointer", fontSize: "0.8rem", border: `2px solid ${selectedLabel.name === item.name ? item.color : "#eee"}`,
//                   backgroundColor: selectedLabel.name === item.name ? `${item.color}15` : "#fff", display: "flex", alignItems: "center"
//                 }}
//               >
//                 <div style={{ width: "10px", height: "10px", borderRadius: "50%", backgroundColor: item.color, marginRight: "8px" }} />
//                 {item.name}
//               </div>
//             ))}
//           </div>
//         </div>

//         {/* SAVE BUTTON */}
//         <button 
//             onClick={handleSaveAll}
//             style={{ 
//                 marginBottom: "20px", padding: "12px", backgroundColor: "#2980b9", color: "white", 
//                 border: "none", borderRadius: "5px", cursor: "pointer", fontWeight: "bold" 
//             }}
//         >
//             SAVE XML, IMAGE & DB
//         </button>

//         {/* 4. ANNOTATIONS LIST */}
//         <div style={{ flex: 1, overflowY: "auto", borderTop: "1px solid #eee", paddingTop: "15px" }}>
//           <span style={{ fontWeight: "bold", fontSize: "0.9rem", color: "#555" }}>Annotations ({polygons.length})</span>
//           <div style={{ marginTop: "10px" }}>
//             {polygons.map((poly, idx) => (
//               <div 
//                 key={poly.id}
//                 onMouseEnter={() => setHoveredId(poly.id)}
//                 onMouseLeave={() => setHoveredId(null)}
//                 onClick={() => setEditingId(poly.id)}
//                 style={{ 
//                   padding: "10px", marginBottom: "8px", borderRadius: "4px", cursor: "pointer", fontSize: "0.85rem",
//                   borderLeft: `5px solid ${poly.color}`, backgroundColor: hoveredId === poly.id || editingId === poly.id ? "#f0f7ff" : "#fff",
//                   boxShadow: "0 1px 3px rgba(0,0,0,0.05)", display: "flex", flexDirection: "column", gap: "5px"
//                 }}
//               >
//                 <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
//                    <span style={{ fontWeight: "bold" }}>{idx + 1}.</span>
//                    <select 
//                       value={poly.type} 
//                       onClick={(e) => e.stopPropagation()} 
//                       onChange={(e) => {
//                           const selectedClass = labelClasses.find(l => l.name === e.target.value);
//                           updatePolygon(poly.id, { type: e.target.value, label: e.target.value, color: selectedClass.color });
//                       }}
//                       style={{ fontSize: "0.8rem", padding: "2px", flex: 1, margin: "0 10px" }}
//                     >
//                       {labelClasses.map(l => <option key={l.name} value={l.name}>{l.name}</option>)}
//                     </select>
//                    <span onClick={(e) => { e.stopPropagation(); setPolygons(polygons.filter(p => p.id !== poly.id)); }} style={{ color: "#ff4d4f", fontSize: "0.8rem", fontWeight: "bold" }}>Delete</span>
//                 </div>
//               </div>
//             ))}
//           </div>
//         </div>
//       </div>

//       {/* CANVAS */}
//       <div style={{ flex: 1, display: "flex", justifyContent: "center", alignItems: "center", backgroundColor: "#2c3e50", position: "relative" }}>
        
//         <Stage
//           width={window.innerWidth - 350}
//           height={window.innerHeight}
//           onMouseDown={handleMouseDown}
//           onMouseMove={handleMouseMove}
//           onWheel={handleWheel}
//           scaleX={stageScale}
//           scaleY={stageScale}
//           x={stagePos.x}
//           y={stagePos.y}
//           draggable={!isDrawingMode}
//           onDragEnd={(e) => setStagePos({ x: e.target.x(), y: e.target.y() })}
//           ref={stageRef}
//           style={{ backgroundColor: "#000", cursor: isDrawingMode ? "crosshair" : "grab" }}
//         >
//           <Layer>
//             {img && <KonvaImage image={img} />}

//             {polygons.map((poly) => {
//               const isSelected = editingId === poly.id;
//               const isHovered = hoveredId === poly.id;
//               const active = isSelected || isHovered;
//               return (
//                 <Group key={poly.id} onMouseEnter={() => setHoveredId(poly.id)} onMouseLeave={() => setHoveredId(null)}>
//                   <Line
//                     points={poly.points}
//                     stroke={isSelected ? "white" : poly.color}
//                     strokeWidth={isSelected ? 4 / stageScale : 2 / stageScale}
//                     fill={active ? `${poly.color}88` : `${poly.color}33`}
//                     closed={true}
//                   />
//                   {active && Array.from({ length: poly.points.length / 2 }).map((_, i) => (
//                     <Circle key={i} x={poly.points[i * 2]} y={poly.points[i * 2 + 1]} radius={5 / stageScale} fill={poly.color} stroke="white" strokeWidth={1 / stageScale} />
//                   ))}
//                   {active && (
//                     <Text 
//                       x={poly.textX} y={poly.textY} 
//                       text={poly.label} fill="white" 
//                       fontSize={16 / stageScale} fontStyle="bold"
//                       draggable onDragEnd={(e) => updatePolygon(poly.id, { textX: e.target.x(), textY: e.target.y() })}
//                     />
//                   )}
//                 </Group>
//               );
//             })}

//             {currentPoints.length > 0 && (
//               <Group>
//                 <Line points={[...currentPoints, mousePos.x, mousePos.y]} stroke={selectedLabel.color} strokeWidth={2 / stageScale} dash={[5 / stageScale, 5 / stageScale]} />
//                 {Array.from({ length: currentPoints.length / 2 }).map((_, i) => (
//                   <Circle key={i} x={currentPoints[i * 2]} y={currentPoints[i * 2 + 1]} radius={6 / stageScale} fill="#fff" stroke={selectedLabel.color} strokeWidth={1 / stageScale} />
//                 ))}
//               </Group>
//             )}
//           </Layer>
//         </Stage>
//       </div>
//     </div>
//   );
// }


// annotation.js
// import React, { useState, useRef, useEffect, useCallback } from "react";
// import { Stage, Layer, Line, Circle, Image as KonvaImage, Text, Group } from "react-konva";
// import useImage from "use-image";

// export default function AnnotationApp() {
//   const [imageSrc, setImageSrc] = useState(null);
//   const [imageName, setImageName] = useState(""); 
  
//   const [polygons, setPolygons] = useState([]); 
//   const [currentPoints, setCurrentPoints] = useState([]); 
//   const [mousePos, setMousePos] = useState({ x: 0, y: 0 }); 
//   const [hoveredId, setHoveredId] = useState(null);
//   const [editingId, setEditingId] = useState(null);
//   const [isDrawingMode, setIsDrawingMode] = useState(false);

//   // --- ZOOM & PAN STATE ---
//   const [stageScale, setStageScale] = useState(1);
//   const [stagePos, setStagePos] = useState({ x: 0, y: 0 });

//   // --- DYNAMIC LABELS STATE ---
//   const [labelClasses, setLabelClasses] = useState([
//     { name: "Normal", color: "#2ecc71" },
//     { name: "SCC", color: "#e74c3c" }
//   ]);
//   const [selectedLabel, setSelectedLabel] = useState(labelClasses[0]);
//   const [newLabelName, setNewLabelName] = useState("");
//   const [newLabelColor, setNewLabelColor] = useState("#3498db");

//   const stageRef = useRef();
//   const [img] = useImage(imageSrc);

//   const handleUpload = (e) => {
//     if (e.target.files && e.target.files[0]) {
//       const file = e.target.files[0];
//       const url = URL.createObjectURL(file);
//       setImageSrc(url);
//       setImageName(file.name);
//       setPolygons([]);
//       setCurrentPoints([]);
//       setStageScale(1);
//       setStagePos({ x: 0, y: 0 });
//     }
//   };

//   // --- SAVE FUNCTION CONNECTED TO SERVER ---
//   const handleSaveAll = async () => {
//     if (!img || polygons.length === 0) {
//       alert("No annotations to save.");
//       return;
//     }

//     const stage = stageRef.current;

//     // 1. PREPARE STAGE FOR FULL RESOLUTION CAPTURE
//     const oldScale = stage.scaleX();
//     const oldPos = stage.position();
//     const oldWidth = stage.width();
//     const oldHeight = stage.height();

//     // Set stage to match the actual image size to avoid cropping
//     stage.width(img.width);
//     stage.height(img.height);
//     stage.scale({ x: 1, y: 1 });
//     stage.position({ x: 0, y: 0 });
    
//     // Force redraw to update
//     stage.batchDraw();

//     // 2. GENERATE IMAGE DATA
//     const dataURL = stage.toDataURL({ 
//         pixelRatio: 1, 
//         mimeType: "image/jpeg", 
//         quality: 0.9 
//     }); 

//     // 3. RESTORE USER VIEW
//     stage.width(oldWidth);
//     stage.height(oldHeight);
//     stage.scale({ x: oldScale, y: oldScale });
//     stage.position(oldPos);
//     stage.batchDraw();

//     // 4. PREPARE PAYLOADS
//     const xmlPayload = {
//       imageName: imageName,
//       width: img.width,
//       height: img.height,
//       annotations: polygons
//     };

//     const imagePayload = {
//       imageName: imageName,
//       imageData: dataURL
//     };

//     try {
//       // A. Save XML Locally
//       const xmlRes = await fetch("http://localhost:5000/save-xml", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(xmlPayload),
//       });
//       if(!xmlRes.ok) throw new Error("Failed to save XML");
//       const xmlData = await xmlRes.json();

//       // B. Save Image Locally
//       const imgRes = await fetch("http://localhost:5000/save-image", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(imagePayload),
//       });
//       if(!imgRes.ok) throw new Error("Failed to save Image");
//       const imgData = await imgRes.json();

//       // C. Save Addresses to MongoDB
//       if (xmlData.success && imgData.success) {
//         const dbPayload = {
//             imageName: imageName,
//             xmlPath: xmlData.path,
//             imagePath: imgData.path
//         };

//         const dbRes = await fetch("http://localhost:5000/save-db", {
//             method: "POST",
//             headers: { "Content-Type": "application/json" },
//             body: JSON.stringify(dbPayload),
//         });

//         if (dbRes.ok) {
//             alert(`✅ Saved Successfully!\nXML: ${xmlData.path}\nDB Saved.`);
//         } else {
//             alert("Files saved, but DB update failed.");
//         }
//       } 

//     } catch (error) {
//       console.error("Error saving:", error);
//       alert(`Server error: ${error.message}`);
//     }
//   };

//   // --- DYNAMIC LABEL LOGIC ---
//   const addNewLabel = () => {
//     if (!newLabelName.trim()) return;
//     const exists = labelClasses.find(l => l.name.toLowerCase() === newLabelName.toLowerCase());
//     if (exists) return alert("Label already exists");
    
//     const newEntry = { name: newLabelName, color: newLabelColor };
//     setLabelClasses([...labelClasses, newEntry]);
//     setSelectedLabel(newEntry);
//     setNewLabelName("");
//   };

//   // --- ZOOM LOGIC ---
//   const handleWheel = (e) => {
//     e.evt.preventDefault();
//     const scaleBy = 1.1;
//     const stage = stageRef.current;
//     const oldScale = stage.scaleX();
//     const pointer = stage.getPointerPosition();

//     const mousePointTo = {
//       x: (pointer.x - stage.x()) / oldScale,
//       y: (pointer.y - stage.y()) / oldScale,
//     };

//     const newScale = e.evt.deltaY < 0 ? oldScale * scaleBy : oldScale / scaleBy;
//     setStageScale(newScale);
//     setStagePos({
//       x: pointer.x - mousePointTo.x * newScale,
//       y: pointer.y - mousePointTo.y * newScale,
//     });
//   };

//   const handleUndo = useCallback(() => {
//     setCurrentPoints((prev) => prev.slice(0, -2));
//   }, []);

//   const finishPolygon = useCallback(() => {
//     if (currentPoints.length >= 6) {
//       setPolygons((prev) => [
//         ...prev,
//         { 
//           id: Date.now(),
//           points: [...currentPoints], 
//           color: selectedLabel.color, 
//           label: selectedLabel.name,
//           type: selectedLabel.name,
//           textX: currentPoints[0],
//           textY: currentPoints[1] - 30,
//         },
//       ]);
//     }
//     setCurrentPoints([]);
//     setIsDrawingMode(false);
//   }, [currentPoints, selectedLabel]);

//   useEffect(() => {
//     const handleKey = (e) => {
//       if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
//       if (e.key.toLowerCase() === "n") {
//         if (isDrawingMode && currentPoints.length > 0) finishPolygon();
//         else { setIsDrawingMode((prev) => !prev); setEditingId(null); }
//       }
//       if (e.key === "Escape") { setCurrentPoints([]); setIsDrawingMode(false); setEditingId(null); }
//       if ((e.ctrlKey || e.metaKey) && e.key === "z") { e.preventDefault(); handleUndo(); }
//     };
//     window.addEventListener("keydown", handleKey);
//     return () => window.removeEventListener("keydown", handleKey);
//   }, [finishPolygon, isDrawingMode, currentPoints, handleUndo]);

//   const handleMouseDown = (e) => {
//     const stage = stageRef.current;
//     const pointer = stage.getPointerPosition();
//     const localPos = {
//       x: (pointer.x - stage.x()) / stage.scaleX(),
//       y: (pointer.y - stage.y()) / stage.scaleY(),
//     };

//     if (isDrawingMode) {
//       const dist = currentPoints.length >= 6 ? Math.sqrt(Math.pow(currentPoints[0] - localPos.x, 2) + Math.pow(currentPoints[1] - localPos.y, 2)) : 100;
//       if (dist < 15 / stageScale) finishPolygon();
//       else setCurrentPoints((prev) => [...prev, localPos.x, localPos.y]);
//       return;
//     }

//     if (hoveredId) setEditingId(hoveredId);
//     else setEditingId(null);
//   };

//   const handleMouseMove = (e) => {
//     const stage = stageRef.current;
//     const pointer = stage.getPointerPosition();
//     if (!pointer) return;
//     setMousePos({
//       x: (pointer.x - stage.x()) / stage.scaleX(),
//       y: (pointer.y - stage.y()) / stage.scaleY(),
//     });
//   };

//   const updatePolygon = (id, updates) => {
//     setPolygons((prev) => prev.map(p => p.id === id ? { ...p, ...updates } : p));
//   };

//   return (
//     <div style={{ display: "flex", height: "100vh", backgroundColor: "#f0f2f5", fontFamily: 'sans-serif', overflow: "hidden" }}>
      
//       {/* SIDEBAR */}
//       <div style={{ width: "350px", padding: "20px", backgroundColor: "#fff", borderRight: "1px solid #d1d1d1", zIndex: 10, display: "flex", flexDirection: "column" }}>
//         <h2 style={{ fontSize: "1.2rem", color: "#333", marginBottom: "20px", fontWeight: "700" }}>Cell Annotation</h2>
        
//         {/* 1. UPLOAD */}
//         <div style={{ marginBottom: "20px" }}>
//           <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600', fontSize: '0.8rem' }}>1. Upload Image</label>
//           <input type="file" onChange={handleUpload} style={{ fontSize: "0.8rem", width: "100%" }} />
//         </div>

//         {/* 2. DYNAMIC LABEL CREATOR */}
//         <div style={{ padding: "10px", background: "#f8f9fa", borderRadius: "8px", border: "1px solid #eee", marginBottom: "20px" }}>
//             <span style={{ fontSize: "0.75rem", fontWeight: "bold", color: "#666" }}>CREATE NEW CLASS</span>
//             <div style={{ display: "flex", gap: "5px", marginTop: "5px" }}>
//                 <input type="text" placeholder="Name" value={newLabelName} onChange={(e) => setNewLabelName(e.target.value)} style={{ flex: 1, padding: "4px", fontSize: "0.8rem" }} />
//                 <input type="color" value={newLabelColor} onChange={(e) => setNewLabelColor(e.target.value)} style={{ width: "30px", border: "none", cursor: "pointer" }} />
//                 <button onClick={addNewLabel} style={{ background: "#333", color: "#fff", border: "none", padding: "0 10px", borderRadius: "4px", cursor: "pointer" }}>+</button>
//             </div>
//         </div>

//         {/* 3. CLASS SELECTOR */}
//         <div style={{ marginBottom: "20px" }}>
//           <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '0.8rem' }}>2. Select Label Type</label>
//           <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
//             {labelClasses.map((item) => (
//               <div 
//                 key={item.name} 
//                 onClick={() => setSelectedLabel(item)}
//                 style={{ 
//                   padding: "8px 12px", borderRadius: "6px", cursor: "pointer", fontSize: "0.8rem", border: `2px solid ${selectedLabel.name === item.name ? item.color : "#eee"}`,
//                   backgroundColor: selectedLabel.name === item.name ? `${item.color}15` : "#fff", display: "flex", alignItems: "center"
//                 }}
//               >
//                 <div style={{ width: "10px", height: "10px", borderRadius: "50%", backgroundColor: item.color, marginRight: "8px" }} />
//                 {item.name}
//               </div>
//             ))}
//           </div>
//         </div>

//         {/* SAVE BUTTON */}
//         <button 
//             onClick={handleSaveAll}
//             style={{ 
//                 marginBottom: "20px", padding: "12px", backgroundColor: "#2980b9", color: "white", 
//                 border: "none", borderRadius: "5px", cursor: "pointer", fontWeight: "bold" 
//             }}
//         >
//             SAVE XML, IMAGE & DB
//         </button>

//         {/* 4. ANNOTATIONS LIST */}
//         <div style={{ flex: 1, overflowY: "auto", borderTop: "1px solid #eee", paddingTop: "15px" }}>
//           <span style={{ fontWeight: "bold", fontSize: "0.9rem", color: "#555" }}>Annotations ({polygons.length})</span>
//           <div style={{ marginTop: "10px" }}>
//             {polygons.map((poly, idx) => (
//               <div 
//                 key={poly.id}
//                 onMouseEnter={() => setHoveredId(poly.id)}
//                 onMouseLeave={() => setHoveredId(null)}
//                 onClick={() => setEditingId(poly.id)}
//                 style={{ 
//                   padding: "10px", marginBottom: "8px", borderRadius: "4px", cursor: "pointer", fontSize: "0.85rem",
//                   borderLeft: `5px solid ${poly.color}`, backgroundColor: hoveredId === poly.id || editingId === poly.id ? "#f0f7ff" : "#fff",
//                   boxShadow: "0 1px 3px rgba(0,0,0,0.05)", display: "flex", flexDirection: "column", gap: "5px"
//                 }}
//               >
//                 <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
//                    <span style={{ fontWeight: "bold" }}>{idx + 1}.</span>
//                    <select 
//                       value={poly.type} 
//                       onClick={(e) => e.stopPropagation()} 
//                       onChange={(e) => {
//                           const selectedClass = labelClasses.find(l => l.name === e.target.value);
//                           updatePolygon(poly.id, { type: e.target.value, label: e.target.value, color: selectedClass.color });
//                       }}
//                       style={{ fontSize: "0.8rem", padding: "2px", flex: 1, margin: "0 10px" }}
//                     >
//                       {labelClasses.map(l => <option key={l.name} value={l.name}>{l.name}</option>)}
//                     </select>
//                    <span onClick={(e) => { e.stopPropagation(); setPolygons(polygons.filter(p => p.id !== poly.id)); }} style={{ color: "#ff4d4f", fontSize: "0.8rem", fontWeight: "bold" }}>Delete</span>
//                 </div>
//               </div>
//             ))}
//           </div>
//         </div>
//       </div>

//       {/* CANVAS */}
//       <div style={{ flex: 1, display: "flex", justifyContent: "center", alignItems: "center", backgroundColor: "#2c3e50", position: "relative" }}>
//         <Stage
//           width={window.innerWidth - 350}
//           height={window.innerHeight}
//           onMouseDown={handleMouseDown}
//           onMouseMove={handleMouseMove}
//           onWheel={handleWheel}
//           scaleX={stageScale}
//           scaleY={stageScale}
//           x={stagePos.x}
//           y={stagePos.y}
//           draggable={!isDrawingMode}
//           onDragEnd={(e) => setStagePos({ x: e.target.x(), y: e.target.y() })}
//           ref={stageRef}
//           style={{ backgroundColor: "#000", cursor: isDrawingMode ? "crosshair" : "grab" }}
//         >
//           <Layer>
//             {img && <KonvaImage image={img} />}

//             {polygons.map((poly) => {
//               const isSelected = editingId === poly.id;
//               const isHovered = hoveredId === poly.id;
//               const active = isSelected || isHovered;
//               return (
//                 <Group key={poly.id} onMouseEnter={() => setHoveredId(poly.id)} onMouseLeave={() => setHoveredId(null)}>
//                   <Line
//                     points={poly.points}
//                     stroke={isSelected ? "white" : poly.color}
//                     strokeWidth={isSelected ? 4 / stageScale : 2 / stageScale}
//                     fill={active ? `${poly.color}88` : `${poly.color}33`}
//                     closed={true}
//                   />
//                   {active && Array.from({ length: poly.points.length / 2 }).map((_, i) => (
//                     <Circle key={i} x={poly.points[i * 2]} y={poly.points[i * 2 + 1]} radius={5 / stageScale} fill={poly.color} stroke="white" strokeWidth={1 / stageScale} />
//                   ))}
//                   {active && (
//                     <Text 
//                       x={poly.textX} y={poly.textY} 
//                       text={poly.label} fill="white" 
//                       fontSize={16 / stageScale} fontStyle="bold"
//                       draggable onDragEnd={(e) => updatePolygon(poly.id, { textX: e.target.x(), textY: e.target.y() })}
//                     />
//                   )}
//                 </Group>
//               );
//             })}

//             {currentPoints.length > 0 && (
//               <Group>
//                 <Line points={[...currentPoints, mousePos.x, mousePos.y]} stroke={selectedLabel.color} strokeWidth={2 / stageScale} dash={[5 / stageScale, 5 / stageScale]} />
//                 {Array.from({ length: currentPoints.length / 2 }).map((_, i) => (
//                   <Circle key={i} x={currentPoints[i * 2]} y={currentPoints[i * 2 + 1]} radius={6 / stageScale} fill="#fff" stroke={selectedLabel.color} strokeWidth={1 / stageScale} />
//                 ))}
//               </Group>
//             )}
//           </Layer>
//         </Stage>
//       </div>
//     </div>
//   );
// }


import React, { useState, useRef, useEffect, useCallback } from "react";
import { Stage, Layer, Line, Circle, Image as KonvaImage, Text, Group } from "react-konva";
import useImage from "use-image";

export default function AnnotationApp() {
  const [imageSrc, setImageSrc] = useState(null);
  const [imageName, setImageName] = useState(""); 
  
  const [polygons, setPolygons] = useState([]); 
  const [currentPoints, setCurrentPoints] = useState([]); 
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 }); 
  const [hoveredId, setHoveredId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [isDrawingMode, setIsDrawingMode] = useState(false);

  // --- ZOOM & PAN STATE ---
  const [stageScale, setStageScale] = useState(1);
  const [stagePos, setStagePos] = useState({ x: 0, y: 0 });

  // --- DYNAMIC LABELS STATE ---
  const [labelClasses, setLabelClasses] = useState([
    { name: "Normal", color: "#2ecc71" },
    { name: "SCC", color: "#e74c3c" },
    { name: "LSIL", color: "#f1c40f" }
  ]);
  const [selectedLabel, setSelectedLabel] = useState(labelClasses[0]);
  const [newLabelName, setNewLabelName] = useState("");
  const [newLabelColor, setNewLabelColor] = useState("#3498db");

  const stageRef = useRef();
  const [img] = useImage(imageSrc);

  const handleUpload = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const url = URL.createObjectURL(file);
      setImageSrc(url);
      setImageName(file.name);
      setPolygons([]);
      setCurrentPoints([]);
      setStageScale(1);
      setStagePos({ x: 0, y: 0 });
    }
  };

  // --- DELETE LOGIC FOR ANNOTATIONS (The Shapes) ---
  const handleDeleteAnnotation = (id) => {
    setPolygons((prev) => prev.filter((p) => p.id !== id));
    if (editingId === id) setEditingId(null);
    if (hoveredId === id) setHoveredId(null);
  };

  // --- DELETE LOGIC FOR LABEL CLASSES (The Pills) ---
  const handleRemoveLabelClass = (className) => {
    if (labelClasses.length <= 1) {
      alert("You must have at least one label type remaining.");
      return;
    }
    const updatedClasses = labelClasses.filter(l => l.name !== className);
    setLabelClasses(updatedClasses);

    // If we deleted the one we are currently using, switch to the first available one
    if (selectedLabel.name === className) {
      setSelectedLabel(updatedClasses[0]);
    }
  };

  const handleSaveAll = async () => {
    if (!img || polygons.length === 0) {
      alert("No annotations to save.");
      return;
    }

    const stage = stageRef.current;
    const oldScale = stage.scaleX();
    const oldPos = stage.position();
    const oldWidth = stage.width();
    const oldHeight = stage.height();

    stage.width(img.width);
    stage.height(img.height);
    stage.scale({ x: 1, y: 1 });
    stage.position({ x: 0, y: 0 });
    stage.batchDraw();

    const dataURL = stage.toDataURL({ pixelRatio: 1, mimeType: "image/jpeg", quality: 0.9 }); 

    stage.width(oldWidth);
    stage.height(oldHeight);
    stage.scale({ x: oldScale, y: oldScale });
    stage.position(oldPos);
    stage.batchDraw();

    const xmlPayload = { imageName, width: img.width, height: img.height, annotations: polygons };
    const imagePayload = { imageName, imageData: dataURL };

    try {
      const xmlRes = await fetch("http://localhost:5000/save-xml", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(xmlPayload) });
      const xmlData = await xmlRes.json();
      const imgRes = await fetch("http://localhost:5000/save-image", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(imagePayload) });
      const imgData = await imgRes.json();

      if (xmlData.success && imgData.success) {
        await fetch("http://localhost:5000/save-db", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ imageName, xmlPath: xmlData.path, imagePath: imgData.path }) });
        alert(`✅ Saved Successfully!`);
      } 
    } catch (error) { alert(`Server error: ${error.message}`); }
  };

  const addNewLabel = () => {
    if (!newLabelName.trim()) return;
    if (labelClasses.find(l => l.name.toLowerCase() === newLabelName.toLowerCase())) return alert("Label already exists");
    const newEntry = { name: newLabelName, color: newLabelColor };
    setLabelClasses([...labelClasses, newEntry]);
    setSelectedLabel(newEntry);
    setNewLabelName("");
  };

  const handleWheel = (e) => {
    e.evt.preventDefault();
    const stage = stageRef.current;
    const oldScale = stage.scaleX();
    const pointer = stage.getPointerPosition();
    const mousePointTo = { x: (pointer.x - stage.x()) / oldScale, y: (pointer.y - stage.y()) / oldScale };
    const newScale = e.evt.deltaY < 0 ? oldScale * 1.1 : oldScale / 1.1;
    setStageScale(newScale);
    setStagePos({ x: pointer.x - mousePointTo.x * newScale, y: pointer.y - mousePointTo.y * newScale });
  };

  const handleUndo = useCallback(() => setCurrentPoints((prev) => prev.slice(0, -2)), []);

  const finishPolygon = useCallback(() => {
    if (currentPoints.length >= 6) {
      setPolygons((prev) => [...prev, { id: Date.now(), points: [...currentPoints], color: selectedLabel.color, label: selectedLabel.name, type: selectedLabel.name, textX: currentPoints[0], textY: currentPoints[1] - 30 }]);
    }
    setCurrentPoints([]);
    setIsDrawingMode(false);
  }, [currentPoints, selectedLabel]);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
      if (e.key.toLowerCase() === "n") isDrawingMode && currentPoints.length > 0 ? finishPolygon() : setIsDrawingMode((prev) => !prev);
      if (e.key === "Escape") { setCurrentPoints([]); setIsDrawingMode(false); setEditingId(null); }
      if ((e.ctrlKey || e.metaKey) && e.key === "z") { e.preventDefault(); handleUndo(); }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [finishPolygon, isDrawingMode, currentPoints, handleUndo]);

  const handleMouseDown = () => {
    const stage = stageRef.current;
    const pointer = stage.getPointerPosition();
    const localPos = { x: (pointer.x - stage.x()) / stage.scaleX(), y: (pointer.y - stage.y()) / stage.scaleY() };

    if (isDrawingMode) {
      const dist = currentPoints.length >= 6 ? Math.sqrt(Math.pow(currentPoints[0] - localPos.x, 2) + Math.pow(currentPoints[1] - localPos.y, 2)) : 100;
      if (dist < 15 / stageScale) finishPolygon();
      else setCurrentPoints((prev) => [...prev, localPos.x, localPos.y]);
      return;
    }
    setEditingId(hoveredId);
  };

  const handleMouseMove = () => {
    const stage = stageRef.current;
    const pointer = stage.getPointerPosition();
    if (pointer) setMousePos({ x: (pointer.x - stage.x()) / stage.scaleX(), y: (pointer.y - stage.y()) / stage.scaleY() });
  };

  const updatePolygon = (id, updates) => setPolygons((prev) => prev.map(p => p.id === id ? { ...p, ...updates } : p));

  return (
    <div style={{ display: "flex", height: "100vh", backgroundColor: "#f0f2f5", fontFamily: 'sans-serif', overflow: "hidden" }}>
      
      {/* SIDEBAR */}
      <div style={{ width: "350px", padding: "20px", backgroundColor: "#fff", borderRight: "1px solid #d1d1d1", zIndex: 10, display: "flex", flexDirection: "column" }}>
        <h2 style={{ fontSize: "1.2rem", color: "#333", marginBottom: "20px", fontWeight: "700" }}>Cell Annotation</h2>
        
        <div style={{ marginBottom: "20px" }}>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600', fontSize: '0.8rem' }}>1. Upload Image</label>
          <input type="file" onChange={handleUpload} style={{ fontSize: "0.8rem", width: "100%" }} />
        </div>

        <div style={{ padding: "10px", background: "#f8f9fa", borderRadius: "8px", border: "1px solid #eee", marginBottom: "20px" }}>
            <span style={{ fontSize: "0.75rem", fontWeight: "bold", color: "#666" }}>CREATE NEW CLASS</span>
            <div style={{ display: "flex", gap: "5px", marginTop: "5px" }}>
                <input type="text" placeholder="Name" value={newLabelName} onChange={(e) => setNewLabelName(e.target.value)} style={{ flex: 1, padding: "4px", fontSize: "0.8rem" }} />
                <input type="color" value={newLabelColor} onChange={(e) => setNewLabelColor(e.target.value)} style={{ width: "30px", border: "none", cursor: "pointer" }} />
                <button onClick={addNewLabel} style={{ background: "#333", color: "#fff", border: "none", padding: "0 10px", borderRadius: "4px", cursor: "pointer" }}>+</button>
            </div>
        </div>

        {/* CLASS SELECTOR WITH DELETE BUTTONS */}
        <div style={{ marginBottom: "20px" }}>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '0.8rem' }}>2. Select Label Type</label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            {labelClasses.map((item) => (
              <div 
                key={item.name} 
                onClick={() => setSelectedLabel(item)}
                style={{ 
                  padding: "6px 10px", borderRadius: "6px", cursor: "pointer", fontSize: "0.8rem", border: `2px solid ${selectedLabel.name === item.name ? item.color : "#eee"}`,
                  backgroundColor: selectedLabel.name === item.name ? `${item.color}15` : "#fff", display: "flex", alignItems: "center"
                }}
              >
                <div style={{ width: "10px", height: "10px", borderRadius: "50%", backgroundColor: item.color, marginRight: "8px" }} />
                <span style={{ marginRight: "6px" }}>{item.name}</span>
                <span 
                  onClick={(e) => { e.stopPropagation(); handleRemoveLabelClass(item.name); }} 
                  style={{ fontWeight: "bold", color: "#bbb", marginLeft: "4px", fontSize: "12px" }}
                  onMouseOver={(e) => e.target.style.color = "#ff4d4f"}
                  onMouseOut={(e) => e.target.style.color = "#bbb"}
                >✕</span>
              </div>
            ))}
          </div>
        </div>

        <button onClick={handleSaveAll} style={{ marginBottom: "20px", padding: "12px", backgroundColor: "#2980b9", color: "white", border: "none", borderRadius: "5px", cursor: "pointer", fontWeight: "bold" }}>SAVE XML, IMAGE & DB</button>

        <div style={{ flex: 1, overflowY: "auto", borderTop: "1px solid #eee", paddingTop: "15px" }}>
          <span style={{ fontWeight: "bold", fontSize: "0.9rem", color: "#555" }}>Annotations ({polygons.length})</span>
          <div style={{ marginTop: "10px" }}>
            {polygons.map((poly, idx) => (
              <div key={poly.id} onMouseEnter={() => setHoveredId(poly.id)} onMouseLeave={() => setHoveredId(null)} onClick={() => setEditingId(poly.id)} style={{ padding: "10px", marginBottom: "8px", borderRadius: "4px", cursor: "pointer", fontSize: "0.85rem", borderLeft: `5px solid ${poly.color}`, backgroundColor: hoveredId === poly.id || editingId === poly.id ? "#f0f7ff" : "#fff", boxShadow: "0 1px 3px rgba(0,0,0,0.05)", display: "flex", flexDirection: "column", gap: "5px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                   <span style={{ fontWeight: "bold" }}>{idx + 1}.</span>
                   <select value={poly.type} onClick={(e) => e.stopPropagation()} onChange={(e) => { const sc = labelClasses.find(l => l.name === e.target.value); updatePolygon(poly.id, { type: e.target.value, label: e.target.value, color: sc.color }); }} style={{ fontSize: "0.8rem", padding: "2px", flex: 1, margin: "0 10px" }}>
                      {labelClasses.map(l => <option key={l.name} value={l.name}>{l.name}</option>)}
                    </select>
                   <span onClick={(e) => { e.stopPropagation(); handleDeleteAnnotation(poly.id); }} style={{ color: "#ff4d4f", fontSize: "0.8rem", fontWeight: "bold" }}>Delete</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CANVAS */}
      <div style={{ flex: 1, display: "flex", justifyContent: "center", alignItems: "center", backgroundColor: "#2c3e50", position: "relative" }}>
        <Stage width={window.innerWidth - 350} height={window.innerHeight} onMouseDown={handleMouseDown} onMouseMove={handleMouseMove} onWheel={handleWheel} scaleX={stageScale} scaleY={stageScale} x={stagePos.x} y={stagePos.y} draggable={!isDrawingMode} onDragEnd={(e) => setStagePos({ x: e.target.x(), y: e.target.y() })} ref={stageRef} style={{ backgroundColor: "#000", cursor: isDrawingMode ? "crosshair" : "grab" }}>
          <Layer>
            {img && <KonvaImage image={img} />}
            {polygons.map((poly) => {
              const active = editingId === poly.id || hoveredId === poly.id;
              return (
                <Group key={poly.id} onMouseEnter={() => setHoveredId(poly.id)} onMouseLeave={() => setHoveredId(null)}>
                  <Line points={poly.points} stroke={editingId === poly.id ? "white" : poly.color} strokeWidth={editingId === poly.id ? 4 / stageScale : 2 / stageScale} fill={active ? `${poly.color}88` : `${poly.color}33`} closed={true} />
                  {active && Array.from({ length: poly.points.length / 2 }).map((_, i) => <Circle key={i} x={poly.points[i * 2]} y={poly.points[i * 2 + 1]} radius={5 / stageScale} fill={poly.color} stroke="white" strokeWidth={1 / stageScale} />)}
                  {active && <Text x={poly.textX} y={poly.textY} text={poly.label} fill="white" fontSize={16 / stageScale} fontStyle="bold" draggable onDragEnd={(e) => updatePolygon(poly.id, { textX: e.target.x(), textY: e.target.y() })} />}
                </Group>
              );
            })}
            {currentPoints.length > 0 && (
              <Group>
                <Line points={[...currentPoints, mousePos.x, mousePos.y]} stroke={selectedLabel.color} strokeWidth={2 / stageScale} dash={[5 / stageScale, 5 / stageScale]} />
                {Array.from({ length: currentPoints.length / 2 }).map((_, i) => <Circle key={i} x={currentPoints[i * 2]} y={currentPoints[i * 2 + 1]} radius={6 / stageScale} fill="#fff" stroke={selectedLabel.color} strokeWidth={1 / stageScale} />)}
              </Group>
            )}
          </Layer>
        </Stage>
      </div>
    </div>
  );
}