class TextureFactory {
    static createCanvasTexture(width, height, drawFunction) { // Canvas üzerinde çizim yaparak Three.js texture üretir.
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");
        drawFunction(ctx, width, height);

        const texture = new THREE.CanvasTexture(canvas);
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(2, 2);

        return texture;
    }

    // Çim zemin için procedural texture oluşturur.
    static createGrassTexture() {
        return this.createCanvasTexture(256, 256, (ctx, w, h) => {
            // Arka plan temel yeşil renkle doldurulur.
            ctx.fillStyle = "#3fa34d";
            ctx.fillRect(0, 0, w, h);

            // Çok sayıda küçük çizgi ile çim taneleri oluşturulur.
            // Her çim tanesi için rastgele konum seçilir.
            for (let i = 0; i < 900; i++) {
                const x = Math.random() * w;
                const y = Math.random() * h;
                const length = 4 + Math.random() * 8; // Çim tanesinin rastgele uzunluğu belirlenir.

                ctx.strokeStyle = Math.random() > 0.5 ? "#2d6a4f" : "#70c45c"; // Çim taneleri için farklı yeşil tonları kullanılır.

                // Çim tanesi çizilir.
                ctx.beginPath();
                ctx.moveTo(x, y);
                ctx.lineTo(x + Math.random() * 3, y - length);
                ctx.stroke();
            }
        });
    }

    // Saman balyaları için procedural saman dokusu oluşturur.
    static createHayTexture() {
        return this.createCanvasTexture(256, 256, (ctx, w, h) => {
            // Arka plan saman rengine boyanır.
            ctx.fillStyle = "#d9a441";
            ctx.fillRect(0, 0, w, h);

            // Saman liflerini temsil eden çok sayıda çizgi oluşturulur.
            for (let i = 0; i < 700; i++) {
                const x = Math.random() * w;
                const y = Math.random() * h;

                ctx.strokeStyle = Math.random() > 0.5 ? "#f0c36a" : "#9f6b1f"; // Saman çizgileri için sarı ve kahverengi tonları seçilir.
                ctx.lineWidth = 1;

                // Yatay ve hafif eğimli saman çizgisi çizilir.
                ctx.beginPath();
                ctx.moveTo(x, y);
                ctx.lineTo(x + 15 + Math.random() * 20, y + Math.random() * 8 - 4);
                ctx.stroke();
            }
        });
    }

    // Metal yüzeyler için procedural texture oluşturur.
    static createMetalTexture() {
        return this.createCanvasTexture(256, 256, (ctx, w, h) => {
            // Metal hissi vermek için gri tonlarında gradient oluşturulur.
            // Gradient içine açık ve koyu gri tonları eklenir.
            const gradient = ctx.createLinearGradient(0, 0, w, h); 
            gradient.addColorStop(0, "#777777");
            gradient.addColorStop(0.5, "#b0b0b0");
            gradient.addColorStop(1, "#555555");

            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, w, h);

            // Metal yüzeyde parlama/çizik etkisi için ince çizgiler eklenir.
            for (let i = 0; i < 120; i++) {
                ctx.strokeStyle = "rgba(255,255,255,0.25)";
                ctx.beginPath();
                ctx.moveTo(0, Math.random() * h);
                ctx.lineTo(w, Math.random() * h);
                ctx.stroke();
            }
        });
    }

    // Kamyon gövdesi için kırmızı araç yüzeyi dokusu oluşturur.
    static createTruckTexture() {
        return this.createCanvasTexture(256, 256, (ctx, w, h) => {
            // Kamyon dokusunun temel kırmızı rengi belirlenir.
            ctx.fillStyle = "#b91c1c";
            ctx.fillRect(0, 0, w, h);

            // Araç yüzeyinde hafif yansıma çizgileri oluşturulur.
            for (let i = 0; i < 40; i++) {
                ctx.strokeStyle = "rgba(255,255,255,0.18)";
                ctx.beginPath();
                ctx.moveTo(0, Math.random() * h);
                ctx.lineTo(w, Math.random() * h);
                ctx.stroke();
            }

            // Küçük koyu lekeler ile yüzey çeşitliliği sağlanır.
            for (let i = 0; i < 20; i++) {
                ctx.fillStyle = "rgba(0,0,0,0.12)";
                ctx.fillRect(Math.random() * w, Math.random() * h, 30, 8);
            }
        });
    }

    // Çitler için ahşap dokusu oluşturur.
    static createWoodTexture() {
        return this.createCanvasTexture(256, 256, (ctx, w, h) => {
            // Ahşap yüzeyin temel kahverengi rengi belirlenir.
            ctx.fillStyle = "#8b5a2b";
            ctx.fillRect(0, 0, w, h);

            // Ahşap damarlarını temsil eden çizgiler oluşturulur.
            for (let i = 0; i < 80; i++) {
                ctx.strokeStyle = Math.random() > 0.5 ? "#5c3317" : "#b07a3c"; // Ahşap çizgileri için koyu ve açık kahverengi tonları seçilir.

                // Ahşap damar çizgisi canvas üzerine çizilir.
                ctx.beginPath();
                ctx.moveTo(0, Math.random() * h);
                ctx.lineTo(w, Math.random() * h);
                ctx.stroke();
            }
        });
    }
}