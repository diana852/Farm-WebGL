class WateringArea {
    
    // Sulama alanının sahneye ekleneceği konum ve istediği su miktarı alınır.
    constructor(scene, x, z, requiredWater) {
        this.scene = scene;
        
        this.requiredWater = requiredWater; // Alanın ihtiyaç duyduğu toplam su miktarı.
        this.currentWater = 0; // Alanın şu ana kadar aldığı su miktarı.
        this.completed = false; // Alanın tamamen sulanıp sulanmadığını tutar.
        this.active = false; // Alanın oyunda aktif olup olmadığını belirtir.

        // Sulama alanını, yazısını ve çiçeklerini tek bir grup altında toplar.
        this.group = new THREE.Group();

        this.createArea(); // Alanın zemin kısmını oluşturur.
        this.createLabel(); // Alanın üzerinde görünen ihtiyaç duyulan su miktarı yazısını oluşturur.

        this.group.position.set(x, 0, z); // Sulama alanının sahnedeki konumu belirlenir.
        this.group.visible = false; // Oyun başında sulama alanı görünmez olur.
        this.group.scale.set(0.01, 0.01, 0.01); // Pop efekti için başlangıçta alan çok küçük ölçeklenir.

        this.scene.add(this.group); // Sulama alanı sahneye eklenir.
    }

    // Sulama alanının dikdörtgen zeminini oluşturur.
    createArea() {
        const ground = new THREE.Mesh(
            new THREE.PlaneGeometry(2.8, 2.2),
            new THREE.MeshBasicMaterial({
                color: 0x90be6d,
                transparent: true,
                opacity: 0.45,
                side: THREE.DoubleSide
            })
        );

        ground.rotation.x = -Math.PI / 2; // Alan zeminde yatay görünsün diye X ekseninde döndürülür.
        this.group.add(ground);

        // Sulama alanının sınırlarını göstermek için kenar çizgileri oluşturulur.
        const border = new THREE.LineSegments(
            new THREE.EdgesGeometry(new THREE.PlaneGeometry(2.8, 2.2)),
            new THREE.LineBasicMaterial({ color: 0x2d6a4f })
        );

        border.rotation.x = -Math.PI / 2;
        this.group.add(border);
    }

    // Alanın istediği su miktarını göstermek için yazı etiketi oluşturur.
    createLabel() {
        // Yazıyı texture olarak kullanmak için canvas oluşturulur.
        const canvas = document.createElement("canvas"); 
        canvas.width = 256;
        canvas.height = 128;

        // Canvas üzerine yazı çizmek için 2D çizim bağlamı alınır.
        const ctx = canvas.getContext("2d");

        // Arka plan ve text rengi
        ctx.fillStyle = "white";
        ctx.fillRect(0, 0, 256, 128);

        ctx.fillStyle = "black";
        ctx.font = "bold 42px Arial";
        ctx.textAlign = "center";
        ctx.fillText(`${this.requiredWater} ml`, 128, 75); // İstenilen su miktarı

        // Canvas, Three.js texture yapısına dönüştürülür ve texture bir plane üzerine kaplanır.
        const texture = new THREE.CanvasTexture(canvas);

        const material = new THREE.MeshBasicMaterial({
            map: texture,
            transparent: true
        });

        const plane = new THREE.Mesh(
            new THREE.PlaneGeometry(1.8, 0.9),
            material
        );

        plane.position.y = 1.4;
        this.group.add(plane);
    }

    // Sulama alanını görünür ve etkileşimli hale getirir.
    activate() {
        this.active = true;
        this.group.visible = true;

        // Pop animasyonu için gerekli
        this.group.scale.set(0.01, 0.01, 0.01);

        let scaleValue = 0.01;

        const pop = () => {
            scaleValue += 0.08;

            if (scaleValue >= 1) {
                this.group.scale.set(1, 1, 1);
                return;
            }

            this.group.scale.set(scaleValue, scaleValue, scaleValue);
            requestAnimationFrame(pop);
        };

        pop();
    }

    // Sulama alanına su ekler ve kullanılan su miktarını döndürür.
    addWater(amount) {
        if (!this.active) return 0;
        if (this.completed) return 0;

        const needed = this.requiredWater - this.currentWater; // Alanın tamamlanması için kalan su miktarı hesaplanır.
        const usedWater = Math.min(amount, needed); // Sürahideki su ile alanın ihtiyacı karşılaştırılır, kullanılacak miktar belirlenir.

        this.currentWater += usedWater; // Kullanılan su alanın mevcut su miktarına eklenir.

        // Gerekli su miktarı tamamlandıysa alan tamamlandı kabul edilir.
        if (this.currentWater >= this.requiredWater) {
            this.completed = true;
            this.spawnFlowers();
        }

        return usedWater; // Sürahiden ne kadar su eksileceğini belirtmek için
    }

    // Alan tamamen sulandığında pembe çiçekler oluşturur.
    spawnFlowers() {
        for (let i = 0; i < 18; i++) {
            const flower = new THREE.Group();

            // Çiçeğin yeşil sapı silindir ile oluşturulur.
            const stem = new THREE.Mesh(
                new THREE.CylinderGeometry(0.02, 0.02, 0.25, 8),
                new THREE.MeshStandardMaterial({ color: 0x2d6a4f })
            );

            stem.position.y = 0.12;
            flower.add(stem);

            // Çiçeğin pembe kısmı küçük bir küre olarak oluşturulur.
            const blossom = new THREE.Mesh(
                new THREE.SphereGeometry(0.06, 12, 12),
                new THREE.MeshStandardMaterial({ color: 0xff69b4 })
            );

            blossom.position.y = 0.28;
            flower.add(blossom);

            flower.position.set(
                (Math.random() - 0.5) * 2,
                0,
                (Math.random() - 0.5) * 1.4
            );

            this.group.add(flower);
        }
    }

    containsPosition(x, z) {
        if (!this.active) return false;

        const worldX = this.group.position.x;
        const worldZ = this.group.position.z;

        return (
            x > worldX - 1.4 &&
            x < worldX + 1.4 &&
            z > worldZ - 1.1 &&
            z < worldZ + 1.1
        );
    }
}