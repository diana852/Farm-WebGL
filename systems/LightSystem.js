// Güneş, ışık, gökyüzü rengi ve bulut sistemini yöneten sınıf.
class LightSystem {
    constructor(scene) {
        this.scene = scene;

        this.sunAngleDegree = 70; // Güneşin yay üzerindeki başlangıç açısı.
        this.lightPowerValue = 3; // Işık parlaklığının başlangıç değeri.

        // Güneş ışığı, güneş modeli ve bulut grubu başlangıçta boş tanımlanır.
        this.sunLight = null;
        this.sunMesh = null;
        this.cloudGroup = null;

        this.createLights(); // Işık kaynakları oluşturulur.
        this.createClouds(); // Bulut objeleri oluşturulur.
        this.updateSunAndLight(); // Başlangıç güneş ve ışık değerleri hesaplanır.
    }

    // Ortam ışığı, güneş ışığı ve güneş modelini oluşturur.
    createLights() {
        const ambient = new THREE.AmbientLight(0xffffff, 0.35); // Sahnenin tamamen karanlık kalmaması için ortam ışığı oluşturulur.
        ambient.name = "ambientLight";
        this.scene.add(ambient);

        this.sunLight = new THREE.PointLight(0xffffff, 3, 150); // Ana güneş ışığı point light olarak oluşturulur.
        this.scene.add(this.sunLight);

        // Güneşi temsil eden sarı küre oluşturulur.
        this.sunMesh = new THREE.Mesh(
            new THREE.SphereGeometry(0.65, 32, 32),
            new THREE.MeshBasicMaterial({ color: 0xffff00 })
        );

        this.scene.add(this.sunMesh);
    }

    createClouds() {
        this.cloudGroup = new THREE.Group();

        // Bulut parçaları beyaz ve yarı saydam materyal ile oluşturulur.
        const cloudMaterial = new THREE.MeshBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.75
        });

        const cloudData = [
            { x: -1.4, y: 0.0, scale: [1.5, 0.8, 0.55] },
            { x: -0.7, y: 0.25, scale: [1.7, 1.0, 0.6] },
            { x: 0.1, y: 0.35, scale: [1.9, 1.1, 0.65] },
            { x: 0.9, y: 0.2, scale: [1.6, 0.9, 0.55] },
            { x: 1.55, y: 0.0, scale: [1.4, 0.75, 0.5] },
            { x: -0.2, y: -0.15, scale: [2.2, 0.75, 0.55] }
        ];

        // Her bulut parçası küre geometrisi ile oluşturulur.
        cloudData.forEach(data => {
            const cloudPart = new THREE.Mesh(
                new THREE.SphereGeometry(0.5, 24, 24),
                cloudMaterial.clone()
            );

            cloudPart.position.set(data.x, data.y, 0);
            cloudPart.scale.set(data.scale[0], data.scale[1], data.scale[2]);
            this.cloudGroup.add(cloudPart);
        });

        this.scene.add(this.cloudGroup);
    }

    // UI sliderından gelen değere göre güneşin pozisyon açısı güncellenir.
    setSunPosition(value) {
        this.sunAngleDegree = Number(value);
        this.updateSunAndLight();
    }

    // UI sliderından gelen değere göre ışık parlaklığı güncellenir.
    setLightPower(value) {
        this.lightPowerValue = Number(value);
        this.updateSunAndLight();
    }

    // Güneş konumu, ışık şiddeti, gökyüzü rengi ve bulutlar güncellenir.
    updateSunAndLight() {
        const angle = THREE.MathUtils.degToRad(this.sunAngleDegree); // Derece cinsinden güneş açısı radyana çevrilir.

        // Güneşin yay üzerindeki X, Y ve Z konumları hesaplanır.
        const radius = 22;
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * 13 - 1.8;
        const z = -9;

        // Güneş ışığı ve güneş küresi aynı konuma yerleştirilir.
        this.sunLight.position.set(x, y, z);
        this.sunMesh.position.copy(this.sunLight.position);

        const dayFactor = Math.max(0, Math.sin(angle));
        const visibleDayFactor = Math.max(0.12, dayFactor);
        const brightnessFactor = this.lightPowerValue / 6; // Slider değerinden parlaklık oranı hesaplanır.

        this.sunLight.intensity = dayFactor * (1 + this.lightPowerValue * 1.7); // Güneş ışığının şiddeti gün faktörü ve parlaklık değerine göre belirlenir.

        const ambientLight = this.scene.getObjectByName("ambientLight");
        ambientLight.intensity = 0.12 + dayFactor * (0.18 + brightnessFactor * 0.35); // Ortam ışığı güneşin konumuna göre değiştirilir.

        // Gökyüzü rengi güneşin konumu ve parlaklığına göre güncellenir.
        this.scene.background = new THREE.Color(
            0.03 + visibleDayFactor * (0.20 + brightnessFactor * 0.20),
            0.04 + visibleDayFactor * (0.30 + brightnessFactor * 0.25),
            0.08 + visibleDayFactor * (0.45 + brightnessFactor * 0.28)
        );

        // Güneş küresinin rengi parlaklık değerine göre güncellenir.
        this.sunMesh.material.color.setRGB(
            1,
            0.75 + brightnessFactor * 0.25,
            0.05
        );

        this.updateClouds(dayFactor, brightnessFactor); // Bulutların konumu ve yoğunluğu güncellenir.
    }

    // Parlaklık azaldıkça bulutların daha belirgin hale gelmesini sağlar.
    updateClouds(dayFactor, brightnessFactor) {
        const cloudAmount = 1 - brightnessFactor; // Bulut miktarı parlaklığın tersine göre hesaplanır.

        this.cloudGroup.visible = dayFactor > 0.15; // Gündüz değilse bulutlar görünmez yapılır.
        this.cloudGroup.position.copy(this.sunMesh.position); // Bulutlar güneşin önüne yakın konumlandırılır.

        this.cloudGroup.position.x -= 0.2 + cloudAmount * 0.35;
        this.cloudGroup.position.y += 0.15;
        this.cloudGroup.position.z += 0.15;

        // Parlaklık azaldıkça bulutlar daha büyük görünür.
        const generalScale = 0.9 + cloudAmount * 1.15;
        this.cloudGroup.scale.set(generalScale, generalScale, generalScale);

        this.cloudGroup.children.forEach(part => {
            part.material.opacity = 0.18 + cloudAmount * 0.78; // Parlaklık azaldıkça bulut opacity değeri artırılır.
        });
    }
}