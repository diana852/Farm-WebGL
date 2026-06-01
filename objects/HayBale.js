class HayBaleFactory {
    static create(scene, collidableObjects, x, z) {
        const baleGroup = new THREE.Group();

        // Saman balyasının ana gövdesi kutu geometri ile oluşturulur.
        const bale = new THREE.Mesh(
            new THREE.BoxGeometry(1, 0.7, 1),
            new THREE.MeshStandardMaterial({
            map: TextureFactory.createHayTexture(), // Balya üzerine procedural saman dokusu uygulanır.
            roughness: 0.9
        })
        );

        bale.position.y = 0.35;
        baleGroup.add(bale);

        // Hover ve seçim durumunda görünen sarı kenar çizgileri oluşturulur.
        const edges = new THREE.LineSegments(
            new THREE.EdgesGeometry(bale.geometry),
            new THREE.LineBasicMaterial({ color: 0xffff00 })
        );

        edges.position.copy(bale.position);
        edges.visible = false;
        baleGroup.add(edges);

        baleGroup.position.set(x, 0, z);

        baleGroup.userData.type = "hayBale";
        baleGroup.userData.mesh = bale;
        baleGroup.userData.edges = edges;
        baleGroup.userData.sizeName = "Orta"; // Balya başlangıçta orta boy olarak ayarlanır.
        baleGroup.userData.sizeValue = 1;
        baleGroup.userData.isLoaded = false; // Balya başlangıçta kamyona yüklenmemiş durumdadır.

        scene.add(baleGroup);
        collidableObjects.push(baleGroup);

        return baleGroup;
    }
}