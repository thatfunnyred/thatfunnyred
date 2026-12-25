
const _container = document.querySelector(".container");
const _input = document.querySelector(".input");
const _output = document.querySelector(".output");

const _ignore_keys = ["Control", "Alt", "Meta", "Tab", "Shift"];

let cmdl = "";

let isTyping = false;

document.body.addEventListener("keydown", (event) => {

    event.preventDefault();

    switch(event.key)
    {
        case "Backspace":
            cmdl = cmdl.slice(0, -1);
            break;
        case "Enter":
            runCMD(cmdl);
            cmdl = "";
            break;
        default:
            if(event.key.length > 1) break;
            cmdl += event.key;
            break;
    }

    _input.innerText = cmdl + "_";

    isTyping = true;
});

function runCMD(cmd)
{
    _output.innerHTML += "<div class='input-container'><pre class='input-prefix'>[red@visitor ~]$ </pre><p>" + cmd + "</p></div>\n";

    const result = parseCMD(cmd);

    _output.innerHTML += result;
    
    _container.scrollTo(0, _output.scrollHeight);
}

function parseCMD(cmd)
{
    switch(cmd)
    {
        case "clear":
            _output.innerText = "";
            return "";
        default:
            return "<p class='error'>error the given command doesn't exist in the current context.</p>\n";
    }
}

let inputAnimState = false
function animInput()
{
    if(isTyping)
    {
        isTyping = false;
        return;
    }

    _input.innerText = cmdl + (inputAnimState ? "" : "_");
    inputAnimState = !inputAnimState;    
}

setInterval(animInput, 500);
