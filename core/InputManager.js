// Klavye girişlerini yöneten sınıf.
class InputManager {
    constructor() {
        this.keys = {};

        // tuşa basılı
        document.addEventListener("keydown", (e) => {
            this.keys[e.key.toLowerCase()] = true;
        });

        // tuşa basılmıyor
        document.addEventListener("keyup", (e) => {
            this.keys[e.key.toLowerCase()] = false;
        });
    }

    isKeyPressed(key) {
        return this.keys[key.toLowerCase()] === true;
    }
}