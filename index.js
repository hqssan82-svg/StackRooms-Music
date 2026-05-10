
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.10.0/firebase-app.js";
import { getFirestore,collection,addDoc,getDocs,getDoc,doc,setDoc } from "https://www.gstatic.com/firebasejs/12.10.0/firebase-firestore.js";


const firebaseConfig = {
    apiKey: "AIzaSyA7u2dT6s1ZBelW_oeanodY43wbz3tmC3I",
    authDomain: "music-player-d0d27.firebaseapp.com",
    projectId: "music-player-d0d27",
    storageBucket: "music-player-d0d27.firebasestorage.app",
    messagingSenderId: "83527880959",
    appId: "1:83527880959:web:74c3dcbdfb0c6224283cca",
    measurementId: "G-H1W19EVV2D"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app)

let songs = []
let playlists = []
let currentSong;
const audio = document.createElement("audio")
document.body.appendChild(audio)


const path = window.location.pathname

async function body () {
    async function homePage () {
        async function loadTopbar () {
        if (!path.endsWith("songs.html")) {
        const response = await fetch("topbar.html")
        const data = await response.text()
        document.getElementById("topbar-container").innerHTML = data}

        const allButtons = document.querySelectorAll(".topbar-buttons")
        const homeButton = document.getElementById("home-button")
        const aboutButton = document.getElementById("about-button")
        const adminButton = document.getElementById("admin-button")

        allButtons.forEach((button) => {button.classList.remove("active")})

        if (path.endsWith("home.html")) {
            homeButton.classList.add("active")
        }
        else if (path.endsWith("about.html")) {
            aboutButton.classList.add("active")
        }
        else if (path.endsWith("admin.html")) {
            adminButton.classList.add("active")
        }

        homeButton.onclick = () => {window.location.href = "home.html"}
        aboutButton.onclick = () => {window.location.href = "about.html"}
        adminButton.onclick = () => {window.location.href = "admin.html"}

        }
        async function loadingSongs() {

        const querySelector = await getDocs(collection(db,"Music"))
        querySelector.forEach((doc) => {
            songs.push({songName : doc.data().songName, songUrl : doc.data().songUrl})
        })
        loadingPlayerState()
        window.addEventListener("beforeunload",savingSongs)
        }
        async function homePageSongs () {
            if (path.endsWith("home.html")) {
                const progressBar = document.getElementById("progress-bar")
                const musicDiv = document.getElementById("songs-music-div")
                musicDiv.addEventListener("wheel",(e) => {
                    e.preventDefault();
                    musicDiv.scrollLeft += e.deltaY
                })

                songs.forEach((song) => {
                    const currentlyPlayingLabel = document.getElementById("current-song-name")
                    const volumeBar = document.getElementById("volume-bar")
                    const pauseButton = document.getElementById("pause-button")

                    audio.id = "audio"
                    const div = document.createElement("div")
                    div.classList.add("song-div")
                    div.style.animationName = "loading-songs"
                    div.style.animationDuration = "1s"

                    const nameLabel = document.createElement("h1")
                    nameLabel.textContent = song.songName
                    nameLabel.classList.add("song-name")

                    const playButton = document.createElement("button")
                    playButton.classList.add("song-button")
                    playButton.textContent = "Play Song"

                    playButton.onclick = () => {
                        audio.src = song.songUrl
                        pauseButton.style.backgroundImage = "url(pause.png)"

                        currentSong = song.songName
                        audio.play()
                        audio.onloadedmetadata =() => {
                            progressBar.max = audio.duration
                            audio.currentTime = 0
                        }   
                        currentlyPlayingLabel.textContent = currentSong
                        audio.ontimeupdate =() => {
                            progressBar.value = audio.currentTime
                        }
                        progressBar.oninput = () => {
                            audio.currentTime = progressBar.value
                        }
                        volumeBar.oninput = () => {
                            audio.volume = volumeBar.value
                        }
                        audio.volume = volumeBar.value
                    }
                    

                    musicDiv.appendChild(div)
                    div.appendChild(nameLabel)
                    div.appendChild(playButton)
                
                })
            }
            botttomButtons()
        }
        async function viewAllSongs () {
            const viewAllSongsButton = document.getElementById("view-all-songs-button")

            viewAllSongsButton.onclick = () => {viewingSongs()}
        }
        async function viewingSongs () {
            savingSongs()

            window.location.href = "view-all-songs.html"
        }
        async function loadingPlayerState() {
            const currentlyPlayingLabel = document.getElementById("current-song-name")
            const volumeBar = document.getElementById("volume-bar")
            const pauseButton = document.getElementById("pause-button")
            const progressBar = document.getElementById("progress-bar")

            const saved = localStorage.getItem("audioData")
            if (!saved) return;

            const state = JSON.parse(saved)

            audio.src = state.audioSrc
            audio.loop = state.isLooping
            currentSong = state.currentSong

            audio.onloadedmetadata = () => {
                audio.currentTime = state.currentTime
                progressBar.max = audio.duration
            }
            
            currentlyPlayingLabel.textContent = currentSong
            audio.ontimeupdate =() => {
            progressBar.value = audio.currentTime
            }
        
            progressBar.oninput = () => {
                audio.currentTime = progressBar.value
            }
            volumeBar.oninput = () => {
                audio.volume = volumeBar.value
            }
            audio.volume = state.audioVolume
            volumeBar.value = state.audioVolume

            if (state.paused && audio.src) {
                audio.play().catch(() => {})
                pauseButton.style.backgroundImage = "url(pause.png)" 
            }
            else {
                pauseButton.style.backgroundImage = "url(play.png)"
            }
            
        }
        async function botttomButtons() {
            const pauseButton = document.getElementById("pause-button")
            const loopButton = document.getElementById("loop-button")

            document.addEventListener("keydown",(e)=>{
                if (e.code ==="Space") {
                    pauseButton.click()}
                })
            document.addEventListener("keydown",(e) => {
                if (e.code === "KeyL") {
                    loopButton.click()
                }
            })     

            pauseButton.onclick = () => {
                if (audio.paused) {
                    audio.play()
                    pauseButton.style.backgroundImage = "url(pause.png)"
                }
                else {audio.pause()
                    pauseButton.style.backgroundImage = "url(play.png)"
                }
            }
            loopButton.onclick = () => {
                if (audio.loop) {
                    audio.loop = !audio.loop
                    loopButton.style.backgroundImage = "url(loop.png)"
                }
                else {
                    audio.loop = true
                    loopButton.style.backgroundImage = "url(loop1.png)"
                }
            }

            /* Images */
            if (audio.paused) {
                pauseButton.style.backgroundImage= "url(play.png)"
            }
            else {
                pauseButton.style.backgroundImage = "url(pause.png)"
            }

            if (audio.loop) {
                loopButton.style.backgroundImage = "url(loop1.png)"
            }
            else {
                loopButton.style.backgroundImage = "url(loop.png)"
            }
        }
        async function savingSongs() {
            const saved = {
                currentTime: audio.currentTime,
                currentSong: currentSong,
                isPaused : audio.paused,
                isLooping : audio.loop,
                audioSrc : audio.src,
                audioVolume : audio.volume
            }

            localStorage.setItem("audioData",JSON.stringify(saved))
            
        }

loadTopbar()
await loadingSongs()
await homePageSongs()
await viewAllSongs()

}
    async function viewAllPage() {
        const pauseButton = document.getElementById("pause-button")
        const loopButton = document.getElementById("loop-button")

        async function loadingExistingSong () {
            botttomButtons()
            const currentlyPlayingLabel = document.getElementById("current-song-name")
            const volumeBar = document.getElementById("volume-bar")
            const pauseButton = document.getElementById("pause-button")
            const progressBar = document.getElementById("progress-bar")

            const saved = localStorage.getItem("audioData")
            if (!saved) return;

            const state = JSON.parse(saved)

            audio.src = state.audioSrc
            audio.loop = state.isLooping
            currentSong = state.currentSong

            audio.onloadedmetadata = () => {
                audio.currentTime = state.currentTime
                progressBar.max = audio.duration
            }
            
            currentlyPlayingLabel.textContent = currentSong
            audio.ontimeupdate =() => {
            progressBar.value = audio.currentTime
            }
        
            progressBar.oninput = () => {
                audio.currentTime = progressBar.value
            }
            volumeBar.oninput = () => {
                audio.volume = volumeBar.value
            }
            audio.volume = state.audioVolume
            volumeBar.value = state.audioVolume

            if (state.paused && audio.src) {
                audio.play().catch(() => {})
                pauseButton.style.backgroundImage = "url(pause.png)" 
            }
            else {
                pauseButton.style.backgroundImage = "url(play.png)"
            }
        }
        function handleGlobalKeys (e) {
            if (e.code==="Space") {
                pauseButton.click()
                e.preventDefault();
            }
            if (e.code==="KeyL") {
                loopButton.click()
            }
        }
        async function botttomButtons() {
            const pauseButton = document.getElementById("pause-button")
            const loopButton = document.getElementById("loop-button")

            document.addEventListener("keydown",handleGlobalKeys)    

            pauseButton.onclick = () => {
                if (audio.paused) {
                    audio.play()
                    pauseButton.style.backgroundImage = "url(pause.png)"
                }
                else {audio.pause()
                    pauseButton.style.backgroundImage = "url(play.png)"
                }
            }
            loopButton.onclick = () => {
                if (audio.loop) {
                    audio.loop = !audio.loop
                    loopButton.style.backgroundImage = "url(loop.png)"
                }
                else {
                    audio.loop = true
                    loopButton.style.backgroundImage = "url(loop1.png)"
                }
            }

            /* Images */
            if (audio.paused) {
                pauseButton.style.backgroundImage= "url(play.png)"
            }
            else {
                pauseButton.style.backgroundImage = "url(pause.png)"
            }

            if (audio.loop) {
                loopButton.style.backgroundImage = "url(loop1.png)"
            }
            else {
                loopButton.style.backgroundImage = "url(loop.png)"
            }
            
            window.addEventListener("beforeunload",savingSongs)
        }
        async function savingSongs() {
        const saved = {
            currentTime: audio.currentTime,
            currentSong: currentSong,
            isPaused : audio.paused,
            isLooping : audio.loop,
            audioSrc : audio.src,
            audioVolume : audio.volume
        }

        localStorage.setItem("audioData",JSON.stringify(saved))
        
        }
        async function normalButtons () {
            const searchBar = document.getElementById("search-bar")
            const goBackButton = document.getElementById("go-back-button")

            function focusin () {
                document.removeEventListener("keydown",handleGlobalKeys)
            }
            function focusout () {
                document.addEventListener("keydown",handleGlobalKeys)
            }

            searchBar.addEventListener("focusin",focusin)
            searchBar.addEventListener("focusout",focusout)

            goBackButton.onclick = () => {
                window.location.href = "home.html"
            }
        }
        async function loadingSongs () {
            const querySelector = await getDocs(collection(db,"Music"))
            querySelector.forEach(doc =>{
                songs.push({songName:doc.data().songName,songUrl : doc.data().songUrl})
            })
        }
        async function showingSongs () {
            songs.forEach((song) => {
                const currentlyPlayingLabel = document.getElementById("current-song-name")
                const volumeBar = document.getElementById("volume-bar")
                const pauseButton = document.getElementById("pause-button")
                const musicDiv = document.getElementById("view-all-songs-div")
                const progressBar = document.getElementById("progress-bar")

                audio.id = "audio"
                const div = document.createElement("div")
                div.classList.add("song-div")
                div.style.animationName = "loading-songs"
                div.style.animationDuration = "1s"

                const nameLabel = document.createElement("h1")
                nameLabel.textContent = song.songName
                nameLabel.classList.add("song-name")

                const playButton = document.createElement("button")
                playButton.classList.add("song-button")
                playButton.textContent = "Play Song"

                playButton.onclick = () => {
                    audio.src = song.songUrl
                        pauseButton.style.backgroundImage = "url(pause.png)"

                        currentSong = song.songName
                        audio.play()
                        audio.onloadedmetadata =() => {
                            progressBar.max = audio.duration
                            audio.currentTime = 0
                        }   
                        currentlyPlayingLabel.textContent = currentSong
                        audio.ontimeupdate =() => {
                            progressBar.value = audio.currentTime
                        }
                        progressBar.oninput = () => {
                            audio.currentTime = progressBar.value
                        }
                        volumeBar.oninput = () => {
                            audio.volume = volumeBar.value
                        }
                        audio.volume = volumeBar.value
                }
                musicDiv.appendChild(div)
                div.appendChild(nameLabel)
                div.appendChild(playButton)
            })
        }
        async function searchFeature() {
            
            const searchBar = document.getElementById("search-bar")
            function keydown(e) {
                if (e.code === "Enter") {
                    search()
                }
            }
            function search() {
                const songDiv = document.getElementById("view-all-songs-div")
                songDiv.innerHTML = ""
                songs.forEach((song) => {
                    if (song.songName.toLowerCase().includes(searchBar.value.toLowerCase())) {
                        

                        const currentlyPlayingLabel = document.getElementById("current-song-name")
                        const volumeBar = document.getElementById("volume-bar")
                        const pauseButton = document.getElementById("pause-button")
                        const musicDiv = document.getElementById("view-all-songs-div")
                        const progressBar = document.getElementById("progress-bar")

                        audio.id = "audio"
                        const div = document.createElement("div")
                        div.classList.add("song-div")
                        div.style.animationName = "loading-songs"
                        div.style.animationDuration = "1s"

                        const nameLabel = document.createElement("h1")
                        nameLabel.textContent = song.songName
                        nameLabel.classList.add("song-name")

                        const playButton = document.createElement("button")
                        playButton.classList.add("song-button")
                        playButton.textContent = "Play Song"

                        playButton.onclick = () => {
                            audio.src = song.songUrl
                                pauseButton.style.backgroundImage = "url(pause.png)"

                                currentSong = song.songName
                                audio.play()
                                audio.onloadedmetadata =() => {
                                    progressBar.max = audio.duration
                                    audio.currentTime = 0
                                }   
                                currentlyPlayingLabel.textContent = currentSong
                                audio.ontimeupdate =() => {
                                    progressBar.value = audio.currentTime
                                }
                                progressBar.oninput = () => {
                                    audio.currentTime = progressBar.value
                                }
                                volumeBar.oninput = () => {
                                    audio.volume = volumeBar.value
                                }
                                audio.volume = volumeBar.value
                        }
                        songDiv.appendChild(div)
                        div.appendChild(nameLabel)
                        div.appendChild(playButton)
                            }
                        })
            }
            searchBar.addEventListener("keydown",keydown)
        }
 
        await loadingExistingSong()
        await normalButtons()
        await loadingSongs()
        await showingSongs()
        await searchFeature()
}
    async function aboutPage () {
        async function loadTopbar () {
        if (!path.endsWith("songs.html")) {
        const response = await fetch("topbar.html")
        const data = await response.text()
        document.getElementById("topbar-container").innerHTML = data}

        const allButtons = document.querySelectorAll(".topbar-buttons")
        const homeButton = document.getElementById("home-button")
        const aboutButton = document.getElementById("about-button")
        const adminButton = document.getElementById("admin-button")

        allButtons.forEach((button) => {button.classList.remove("active")})

        if (path.endsWith("home.html")) {
            homeButton.classList.add("active")
        }
        else if (path.endsWith("about.html")) {
            aboutButton.classList.add("active")
        }
        else if (path.endsWith("admin.html")) {
            adminButton.classList.add("active")
        }

        homeButton.onclick = () => {window.location.href = "home.html"}
        aboutButton.onclick = () => {window.location.href = "about.html"}
        adminButton.onclick = () => {window.location.href = "admin.html"}

        }
        async function loadingPlayerState() {
            const currentlyPlayingLabel = document.getElementById("current-song-name")
            const volumeBar = document.getElementById("volume-bar")
            const pauseButton = document.getElementById("pause-button")
            const progressBar = document.getElementById("progress-bar")

            const saved = localStorage.getItem("audioData")
            if (!saved) return;

            const state = JSON.parse(saved)

            audio.src = state.audioSrc
            audio.loop = state.isLooping
            currentSong = state.currentSong

            audio.onloadedmetadata = () => {
                audio.currentTime = state.currentTime
                progressBar.max = audio.duration
            }
            
            currentlyPlayingLabel.textContent = currentSong
            audio.ontimeupdate =() => {
            progressBar.value = audio.currentTime
            }
        
            progressBar.oninput = () => {
                audio.currentTime = progressBar.value
            }
            volumeBar.oninput = () => {
                audio.volume = volumeBar.value
            }
            audio.volume = state.audioVolume
            volumeBar.value = state.audioVolume

            if (state.paused && audio.src) {
                audio.play().catch(() => {})
                pauseButton.style.backgroundImage = "url(pause.png)" 
            }
            else {
                pauseButton.style.backgroundImage = "url(play.png)"
            }
            
        }
        async function botttomButtons() {
            const pauseButton = document.getElementById("pause-button")
            const loopButton = document.getElementById("loop-button")

            document.addEventListener("keydown",(e)=>{
                if (e.code ==="Space") {
                    pauseButton.click()}
                })
            document.addEventListener("keydown",(e) => {
                if (e.code === "KeyL") {
                    loopButton.click()
                }
            })     

            pauseButton.onclick = () => {
                if (audio.paused) {
                    audio.play()
                    pauseButton.style.backgroundImage = "url(pause.png)"
                }
                else {audio.pause()
                    pauseButton.style.backgroundImage = "url(play.png)"
                }
            }
            loopButton.onclick = () => {
                if (audio.loop) {
                    audio.loop = !audio.loop
                    loopButton.style.backgroundImage = "url(loop.png)"
                }
                else {
                    audio.loop = true
                    loopButton.style.backgroundImage = "url(loop1.png)"
                }
            }

            /* Images */
            if (audio.paused) {
                pauseButton.style.backgroundImage= "url(play.png)"
            }
            else {
                pauseButton.style.backgroundImage = "url(pause.png)"
            }

            if (audio.loop) {
                loopButton.style.backgroundImage = "url(loop1.png)"
            }
            else {
                loopButton.style.backgroundImage = "url(loop.png)"
            }
        }
        async function savingSongs() {
            const saved = {
                currentTime: audio.currentTime,
                currentSong: currentSong,
                isPaused : audio.paused,
                isLooping : audio.loop,
                audioSrc : audio.src,
                audioVolume : audio.volume
            }

            localStorage.setItem("audioData",JSON.stringify(saved))
            
        }
        async function miscellaneous () {        
            function textDiving(e) {
                if (e.code === "Space") {
                    e.preventDefault()
                }
            }

            document.addEventListener("keydown", textDiving)
        }

        
        await loadTopbar()
        await loadingPlayerState()
        await botttomButtons()
        await miscellaneous()
        window.addEventListener("beforeunload",savingSongs)
    }
    async function adminPage () {
        async function loadTopbar () {
        if (!path.endsWith("songs.html")) {
        const response = await fetch("topbar.html")
        const data = await response.text()
        document.getElementById("topbar-container").innerHTML = data}

        const allButtons = document.querySelectorAll(".topbar-buttons")
        const homeButton = document.getElementById("home-button")
        const aboutButton = document.getElementById("about-button")
        const adminButton = document.getElementById("admin-button")

        allButtons.forEach((button) => {button.classList.remove("active")})

        if (path.endsWith("home.html")) {
            homeButton.classList.add("active")
        }
        else if (path.endsWith("about.html")) {
            aboutButton.classList.add("active")
        }
        else if (path.endsWith("admin.html")) {
            adminButton.classList.add("active")
        }

        homeButton.onclick = () => {window.location.href = "home.html"}
        aboutButton.onclick = () => {window.location.href = "about.html"}
        adminButton.onclick = () => {window.location.href = "admin.html"}

        }
        async function loadingPlayerState() {
            const currentlyPlayingLabel = document.getElementById("current-song-name")
            const volumeBar = document.getElementById("volume-bar")
            const pauseButton = document.getElementById("pause-button")
            const progressBar = document.getElementById("progress-bar")

            const saved = localStorage.getItem("audioData")
            if (!saved) return;

            const state = JSON.parse(saved)

            audio.src = state.audioSrc
            audio.loop = state.isLooping
            currentSong = state.currentSong

            audio.onloadedmetadata = () => {
                audio.currentTime = state.currentTime
                progressBar.max = audio.duration
            }
            
            currentlyPlayingLabel.textContent = currentSong
            audio.ontimeupdate =() => {
            progressBar.value = audio.currentTime
            }
        
            progressBar.oninput = () => {
                audio.currentTime = progressBar.value
            }
            volumeBar.oninput = () => {
                audio.volume = volumeBar.value
            }
            audio.volume = state.audioVolume
            volumeBar.value = state.audioVolume

            if (state.paused && audio.src) {
                audio.play().catch(() => {})
                pauseButton.style.backgroundImage = "url(pause.png)" 
            }
            else {
                pauseButton.style.backgroundImage = "url(play.png)"
            }
            
        }
        async function botttomButtons() {
            const pauseButton = document.getElementById("pause-button")
            const loopButton = document.getElementById("loop-button")

            
            function spaceListener (e){
                const isTyping = document.activeElement.tagName === "INPUT" || document.activeElement.tagName === "TEXTAREA";
                if (isTyping) return;
                if (e.code ==="Space") {
                    e.preventDefault();
                    pauseButton.click()}}

            document.addEventListener("keydown",spaceListener)
                
            document.addEventListener("keydown",(e) => {
                const isTyping = document.activeElement.tagName === "INPUT" || document.activeElement.tagName === "TEXTAREA";
                if (isTyping) return;
                if (e.code === "KeyL") {
                    loopButton.click()
                }
            })

            pauseButton.onclick = () => {
                if (audio.paused) {
                    audio.play()
                    pauseButton.style.backgroundImage = "url(pause.png)"
                }
                else {audio.pause()
                    pauseButton.style.backgroundImage = "url(play.png)"
                }
            }
            loopButton.onclick = () => {
                if (audio.loop) {
                    audio.loop = !audio.loop
                    loopButton.style.backgroundImage = "url(loop.png)"
                }
                else {
                    audio.loop = true
                    loopButton.style.backgroundImage = "url(loop1.png)"
                }
            }

            /* Images */
            if (audio.paused) {
                pauseButton.style.backgroundImage= "url(play.png)"
            }
            else {
                pauseButton.style.backgroundImage = "url(pause.png)"
            }

            if (audio.loop) {
                loopButton.style.backgroundImage = "url(loop1.png)"
            }
            else {
                loopButton.style.backgroundImage = "url(loop.png)"
            }
        }
        async function savingSongs() {
            const saved = {
                currentTime: audio.currentTime,
                currentSong: currentSong,
                isPaused : audio.paused,
                isLooping : audio.loop,
                audioSrc : audio.src,
                audioVolume : audio.volume
            }

            localStorage.setItem("audioData",JSON.stringify(saved))
            
        }
        async function misc () {
            window.addEventListener("beforeunload",savingSongs)
        }
        async function functionality() {

            const passwordField = document.getElementById("password-input")
            const enterPasswordButton = document.getElementById("password-button")
            const songNameField = document.getElementById("song-name-input")
            const songUrlField = document.getElementById("song-url-input")
            const songConfirmButton = document.getElementById("content-button")
            const contentInputs = document.getElementById("content-inputs")
            const contentCardDiv = document.getElementById("content-card-div")

            passwordField.addEventListener("keydown",(e)=>{
                if (e.code =="Enter") {
                    enterPasswordButton.click()
                }
            })

            async function unlocking () {
                const passwordData = passwordField.value

                const querySelector = await getDocs(collection(db,"Password"))
                querySelector.forEach((Doc) => {
                    if (passwordData == Doc.data().passwordName) {
                        songNameField.classList.remove("locked")
                        songUrlField.classList.remove("locked")
                        songConfirmButton.classList.remove("locked")
                        contentCardDiv.classList.remove("locked")

                        songNameField.disabled = false
                        songUrlField.disabled = false
                        songConfirmButton.disabled=false

                        window.addEventListener("beforeunload",() =>{
                            songNameField.disabled = true
                            songUrlField.disabled = true
                            songConfirmButton.disabled=true

                            songNameField.classList.add("locked")
                            songUrlField.classList.add("locked")
                            songConfirmButton.classList.add("locked")
                            contentCardDiv.classList.add("locked")
                        })
                    }
                })
            }
            enterPasswordButton.onclick =() => {
             unlocking()
            }

            async function main() {

                async function confirming(songName,songUrl) {
                    const docRef = await addDoc(collection(db,"Music"), {
                        songName:songName,
                        songUrl:songUrl
                    })
                }
                songConfirmButton.onclick = () => {
                    const songName = songNameField.value
                    const songUrl = songUrlField.value

                    confirming(songName,songUrl)
                    songUrlField.value = ""
                    songNameField.value = ""
                }
            }
            main()

        }

        loadTopbar()
        loadingPlayerState()
        botttomButtons()
        misc()
        await functionality()
    }

if (path.endsWith("songs.html")) {
    await viewAllPage()
}
if (path.endsWith("home.html")) {
    await homePage()
}
if (path.endsWith("about.html")) {
    await aboutPage()
}
if (path.endsWith("admin.html")){
    await adminPage()
}
}
body()