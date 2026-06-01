// Belirli bir tuşa uzun süre basıldığında ses çalan sistem. 
// A-D tuşlarına basınca kamyon kendi etrafında dönüyor. 
// D tuşuna belli bir süre basınca ses çalmaya başlıyor. Yapım aşamasında sırf eğlencesine eklemiştim sonra da çıkarmak istemedim öyle kaldı :)
class AudioSystem {
    constructor(inputManager) {
        this.inputManager = inputManager;

        this.dKeyStartTime = null;
        this.isDriftSoundPlaying = false;

        this.driftAudio = new Audio("sounds/drift.mp3");
        this.driftAudio.loop = true;
        this.driftAudio.volume = 0.7;
    }

    update() {
        const dPressed = this.inputManager.isKeyPressed("d");

        if (dPressed) {
            if (this.dKeyStartTime === null) {
                this.dKeyStartTime = performance.now();
            }

            const pressedDuration = performance.now() - this.dKeyStartTime;

            if (pressedDuration >= 3000 && !this.isDriftSoundPlaying) {
                this.playDriftSound();
            }
        } else {
            this.dKeyStartTime = null;
            this.stopDriftSound();
        }
    }

    playDriftSound() {
        this.isDriftSoundPlaying = true;
        this.driftAudio.currentTime = 0;

        this.driftAudio.play().catch(() => {
            console.log("Tarayıcı ses çalmayı engelledi. Sayfaya bir kez tıklayıp tekrar dene.");
        });
    }

    stopDriftSound() {
        if (!this.isDriftSoundPlaying) return;

        this.isDriftSoundPlaying = false;
        this.driftAudio.pause();
        this.driftAudio.currentTime = 0;
    }
}