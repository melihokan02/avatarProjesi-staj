import React, { useRef, useEffect } from "react";
import Webcam from "react-webcam";
import * as handpose from "@tensorflow-models/handpose";

// 🔗 Parmak bağlantı noktaları
const fingerConnections = [
  [0, 1], [1, 2], [2, 3], [3, 4],       // Baş parmak
  [0, 5], [5, 6], [6, 7], [7, 8],       // İşaret parmağı
  [0, 9], [9, 10], [10, 11], [11, 12],  // Orta parmak
  [0, 13], [13, 14], [14, 15], [15, 16],// Yüzük parmağı
  [0, 17], [17, 18], [18, 19], [19, 20] // Serçe parmak
];

const HandTracking = ({ onHandDetected }) => {
  const webcamRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const runHandpose = async () => {
      const net = await handpose.load();
      console.log("Handpose modeli yüklendi.");

      const detect = async () => {
        if (
          webcamRef.current &&
          webcamRef.current.video.readyState === 4 &&
          canvasRef.current
        ) {
          const video = webcamRef.current.video;
          const videoWidth = 480;
          const videoHeight = 360;

          webcamRef.current.video.width = videoWidth;
          webcamRef.current.video.height = videoHeight;
          canvasRef.current.width = videoWidth;
          canvasRef.current.height = videoHeight;

          const hand = await net.estimateHands(video);
          const ctx = canvasRef.current.getContext("2d");
          if (!ctx) return;
          
          ctx.clearRect(0, 0, videoWidth, videoHeight);

          if (hand.length > 0) {
            // Ana komponente algılanan elleri bildir
            if (onHandDetected) {
              onHandDetected(hand);
            }

            hand.forEach(h => {
              const landmarks = h.landmarks;

              // 🔴 Noktaları çiz
              landmarks.forEach(([x, y]) => {
                ctx.beginPath();
                ctx.arc(x, y, 5, 0, 3 * Math.PI);
                ctx.fillStyle = "red";
                ctx.fill();
              });

              // 🔵 Bağlantı çizgileri
              fingerConnections.forEach(([start, end]) => {
                const [x1, y1] = landmarks[start];
                const [x2, y2] = landmarks[end];
                ctx.beginPath();
                ctx.moveTo(x1, y1);
                ctx.lineTo(x2, y2);
                ctx.strokeStyle = "blue";
                ctx.lineWidth = 2;
                ctx.stroke();
              });
            });
          }
        }

        requestAnimationFrame(detect);
      };

      detect();
    };

    runHandpose();
  }, [onHandDetected]);

  return (
    <div style={{ position: "relative", width: "480px", height: "360px" }}>
      <Webcam
        ref={webcamRef}
        style={{ 
          position: "absolute", 
          width: "480px", 
          height: "360px",
          borderRadius: "10px"
        }}
        videoConstraints={{
          width: 480,
          height: 360,
          facingMode: 'user'
        }}
      />
      <canvas
        ref={canvasRef}
        style={{ 
          position: "absolute", 
          width: "480px", 
          height: "360px",
          borderRadius: "10px"
        }}
      />
    </div>
  );
};

export default HandTracking;
