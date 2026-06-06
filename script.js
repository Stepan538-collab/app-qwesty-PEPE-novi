
// ========================
// QUESTBOOK 1.0
// ========================

// XP ODMĚNY

const XP_REWARDS = {
    summer: 100,
    side: 50,
    main: 500,
    secret: 1000
};

// DATA

let quests =
    JSON.parse(localStorage.getItem("quests")) || [];

let xp =
    Number(localStorage.getItem("xp")) || 0;

let pendingSecretTitle = null;

// ELEMENTY

const currentXP =
    document.getElementById("currentXP");

const level =
    document.getElementById("level");

const xpFill =
    document.getElementById("xpFill");

// ========================
// LEVEL SYSTÉM
// ========================

function calculateLevel(totalXP) {
    return Math.floor(totalXP / 500) + 1;
}

function updateXP() {

    currentXP.textContent =
        `${xp} XP`;

    const currentLevel =
        calculateLevel(xp);

    level.textContent =
        currentLevel;

    const progress =
        (xp % 500) / 500 * 100;

    xpFill.style.width =
        `${progress}%`;
}

// ========================
// LOCAL STORAGE
// ========================

function saveData() {

    localStorage.setItem(
        "quests",
        JSON.stringify(quests)
    );

    localStorage.setItem(
        "xp",
        xp
    );
}

// ========================
// PIN SETUP
// ========================

function initPin() {

    const storedPin =
        localStorage.getItem("questbook_pin");

    if (!storedPin) {

        document
            .getElementById("pinSetupScreen")
            .classList.remove("hidden");

    }
}

document
.getElementById("savePinBtn")
.addEventListener("click", () => {

    const pin =
        document.getElementById("newPin").value;

    const confirm =
        document.getElementById("confirmPin").value;

    if (!pin) {

        alert("Zadej PIN");
        return;
    }

    if (pin !== confirm) {

        alert("PINy se neshodují");
        return;
    }

    localStorage.setItem(
        "questbook_pin",
        pin
    );

    document
        .getElementById("pinSetupScreen")
        .classList.add("hidden");
});

// ========================
// NAVIGACE
// ========================

document
.querySelectorAll(".nav-btn")
.forEach(btn => {

    btn.addEventListener("click", () => {

        document
            .querySelectorAll(".page")
            .forEach(page => {

                page.classList.remove("active");

            });

        document
            .querySelectorAll(".nav-btn")
            .forEach(nav => {

                nav.classList.remove("active");

            });

        document
            .getElementById(
                btn.dataset.page
            )
            .classList.add("active");

        btn.classList.add("active");

    });

});

// ========================
// SLOŽKY
// ========================

document
.querySelectorAll(".folder-header")
.forEach(folder => {

    folder.addEventListener("click", () => {

        const target =
            document.getElementById(
                folder.dataset.target
            );

        target.classList.toggle("hidden");

    });

});

// ========================
// NOVÝ QUEST
// ========================

document
.getElementById("addQuestBtn")
.addEventListener("click", addQuest);

function addQuest() {

    const title =
        document.getElementById("questTitle").value;

    const type =
        document.getElementById("questType").value;

    if (!title.trim()) {

        alert("Zadej název questu");
        return;
    }

    quests.push({

        id: Date.now(),

        title,

        type,

        reward: XP_REWARDS[type],

        completed: false,

        photo: null,

        completedAt: null

    });

    saveData();

    renderQuests();

    document
        .getElementById("questTitle")
        .value = "";

    switchPage("questsPage");
}

// ========================
// SWITCH PAGE
// ========================

function switchPage(pageId) {

    document
        .querySelectorAll(".page")
        .forEach(page => {

            page.classList.remove("active");

        });

    document
        .getElementById(pageId)
        .classList.add("active");

    document
        .querySelectorAll(".nav-btn")
        .forEach(btn => {

            btn.classList.remove("active");

            if (
                btn.dataset.page === pageId
            ) {

                btn.classList.add("active");

            }

        });
}

// ========================
// SMAZAT QUEST
// ========================

function deleteQuest(id) {

    if (
        !confirm(
            "Opravdu smazat quest?"
        )
    ) return;

    quests =
        quests.filter(
            quest => quest.id !== id
        );

    saveData();

    renderQuests();

    renderGallery();
}

// ========================
// SPLNĚNÍ QUESTU
// ========================

function completeQuest(id, input) {

    const file =
        input.files[0];

    if (!file) {

        alert(
            "Nahraj fotku jako důkaz."
        );

        return;
    }

    const reader =
        new FileReader();

    reader.onload = function(e) {

        const quest =
            quests.find(
                q => q.id === id
            );

        quest.completed = true;

        quest.photo =
            e.target.result;

        quest.completedAt =
            new Date()
            .toLocaleDateString(
                "cs-CZ"
            );

        xp += quest.reward;

        saveData();

        updateXP();

        renderQuests();

        renderGallery();
    };

    reader.readAsDataURL(file);
}

// ========================
// SECRET QUESTY
// ========================

function askForPin(title) {

    pendingSecretTitle = title;

    document
        .getElementById("pinModal")
        .classList.remove("hidden");

    document
        .getElementById("pinInput")
        .value = "";
}

document
.getElementById("unlockBtn")
.addEventListener("click", () => {

    const entered =
        document
        .getElementById("pinInput")
        .value;

    const realPin =
        localStorage.getItem(
            "questbook_pin"
        );

    if (entered === realPin) {

        alert(
            pendingSecretTitle
        );

        document
            .getElementById("pinModal")
            .classList.add("hidden");

    } else {

        alert(
            "Špatný PIN"
        );

    }

});

// ========================
// RENDER QUESTŮ
// ========================

function renderQuests() {

    document
        .getElementById("summerFolder")
        .innerHTML = "";

    document
        .getElementById("sideFolder")
        .innerHTML = "";

    document
        .getElementById("mainFolder")
        .innerHTML = "";

    document
        .getElementById("secretFolder")
        .innerHTML = "";

    quests
    .filter(q => !q.completed)
    .forEach(quest => {

        const card =
            document.createElement("div");

        card.className =
            "quest-card";

        let titleHTML = "";

        if (
            quest.type === "secret"
        ) {

            titleHTML = `
                <div class="quest-title secret-title">
                    ••••••••••••
                    <button
                        onclick="askForPin('${quest.title}')"
                    >
                        👁
                    </button>
                </div>
            `;

        } else {

            titleHTML = `
                <div class="quest-title">
                    ${quest.title}
                </div>
            `;
        }

        card.innerHTML = `
            ${titleHTML}

            <div class="quest-type">
                ${quest.type}
            </div>

            <div class="quest-xp">
                +${quest.reward} XP
            </div>
        `;

        const fileInput =
            document.createElement("input");

        fileInput.type = "file";

        fileInput.accept =
            "image/*";

        const actions =
            document.createElement("div");

        actions.className =
            "quest-actions";

        const completeBtn =
            document.createElement("button");

        completeBtn.className =
            "complete-btn";

        completeBtn.textContent =
            "Splnit";

        completeBtn.onclick = () =>
            completeQuest(
                quest.id,
                fileInput
            );

        const deleteBtn =
            document.createElement("button");

        deleteBtn.className =
            "delete-btn";

        deleteBtn.textContent =
            "🗑";

        deleteBtn.onclick = () =>
            deleteQuest(
                quest.id
            );

        actions.appendChild(
            completeBtn
        );

        actions.appendChild(
            deleteBtn
        );

        card.appendChild(
            fileInput
        );

        card.appendChild(
            actions
        );

        const container =
            document.getElementById(
                `${quest.type}Folder`
            );

        container.appendChild(
            card
        );

    });

}

// ========================
// GALERIE
// ========================

function renderGallery() {

    const gallery =
        document.getElementById(
            "galleryGrid"
        );

    gallery.innerHTML = "";

    quests
    .filter(q => q.completed)
    .forEach(quest => {

        const item =
            document.createElement("div");

        item.className =
            "gallery-item";

        item.innerHTML = `
            <img src="${quest.photo}">

            <div class="gallery-info">

                <strong>
                    ${quest.title}
                </strong>

                <br>

                ${quest.completedAt}

                <br>

                +${quest.reward} XP

            </div>
        `;

        gallery.appendChild(item);

    });

}

// ========================
// NASTAVENÍ
// ========================

document
.getElementById("changePinBtn")
.addEventListener("click", () => {

    const newPin =
        prompt(
            "Nový PIN"
        );

    if (!newPin) return;

    localStorage.setItem(
        "questbook_pin",
        newPin
    );

    alert(
        "PIN změněn"
    );

});

// ========================
// HRY
// ========================

document
.getElementById("snakeBtn")
.addEventListener("click", () => {

    alert(
        "🐍 Had bude přidán v další verzi."
    );

});

// ========================
// START
// ========================

initPin();

updateXP();

renderQuests();

renderGallery();

function startReflex(){

    const area =
        document.getElementById("gameArea");

    area.innerHTML = `
        <div class="card">
            <h3>Klikni až zezelená</h3>
            <button id="reflexBtn">
                Čekej...
            </button>
        </div>
    `;

    const btn =
        document.getElementById("reflexBtn");

    let startTime;

    btn.disabled = true;

    const delay =
        Math.random()*4000+1000;

    setTimeout(()=>{

        btn.disabled = false;

        btn.style.background =
            "#30d158";

        btn.textContent =
            "KLIKNI!";

        startTime =
            Date.now();

    },delay);

    btn.onclick = ()=>{

        const reaction =
            Date.now()-startTime;

        alert(
            `Reakce: ${reaction} ms`
        );

        if(reaction < 300){

            xp += 10;

            updateXP();

            saveData();
        }

    };

}function startMemory(){

    const area =
        document.getElementById("gameArea");

    const symbols = [
        "🍎","🍎",
        "⚔️","⚔️",
        "👑","👑",
        "🎯","🎯",
        "🐍","🐍",
        "⭐","⭐",
        "🔥","🔥",
        "💎","💎"
    ];

    symbols.sort(
        ()=>Math.random()-0.5
    );

    area.innerHTML =
        `<div class="memory-grid"></div>`;

    const grid =
        area.querySelector(
            ".memory-grid"
        );

    let opened = [];

    let matched = 0;

    symbols.forEach(symbol=>{

        const card =
            document.createElement("div");

        card.className =
            "memory-card";

        card.textContent =
            "?";

        card.onclick = ()=>{

            if(
                opened.length === 2
            ) return;

            card.textContent =
                symbol;

            opened.push({
                card,
                symbol
            });

            if(
                opened.length === 2
            ){

                const [a,b] =
                    opened;

                if(
                    a.symbol === b.symbol
                ){

                    matched++;

                    opened=[];

                    if(
                        matched === 8
                    ){

                        alert(
                            "Vyhrál jsi!"
                        );

                        xp += 20;

                        updateXP();

                        saveData();
                    }

                }else{

                    setTimeout(()=>{

                        a.card.textContent="?";
                        b.card.textContent="?";

                        opened=[];

                    },700);

                }

            }

        };

        grid.appendChild(card);

    });

}
function openSnake(){

    const area =
        document.getElementById("gameArea");

    area.innerHTML =
        `<canvas
            id="snakeCanvas"
            width="300"
            height="300"
            class="snake-canvas">
        </canvas>`;

    const canvas =
        document.getElementById(
            "snakeCanvas"
        );

    const ctx =
        canvas.getContext("2d");

    let snake = [
        {x:10,y:10}
    ];

    let food = {
        x:5,
        y:5
    };

    let dx = 1;
    let dy = 0;

    document.onkeydown = e => {

        if(e.key==="ArrowUp"){
            dx=0;dy=-1;
        }

        if(e.key==="ArrowDown"){
            dx=0;dy=1;
        }

        if(e.key==="ArrowLeft"){
            dx=-1;dy=0;
        }

        if(e.key==="ArrowRight"){
            dx=1;dy=0;
        }

    };

    const game =
        setInterval(draw,150);

    function draw(){

        ctx.clearRect(
            0,0,300,300
        );

        const head = {

            x:
            snake[0].x+dx,

            y:
            snake[0].y+dy

        };

        snake.unshift(head);

        if(
            head.x===food.x &&
            head.y===food.y
        ){

            food = {

                x:Math.floor(
                    Math.random()*15
                ),

                y:Math.floor(
                    Math.random()*15
                )
            };

        }else{

            snake.pop();

        }

        snake.forEach(part=>{

            ctx.fillStyle =
                "lime";

            ctx.fillRect(
                part.x*20,
                part.y*20,
                18,
                18
            );

        });

        ctx.fillStyle =
            "red";

        ctx.fillRect(
            food.x*20,
            food.y*20,
            18,
            18
        );

        if(

            head.x<0 ||
            head.y<0 ||
            head.x>14 ||
            head.y>14

        ){

            clearInterval(game);

            alert(
                `Konec hry\nSkóre: ${
                    snake.length-1
                }`
            );

        }

    }

}