
const _psuedo = document.querySelector(".psuedo-input");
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
    const result = parseCMD(cmd);

    _output.innerText += result;
}

function parseCMD(cmd)
{
    switch(cmd)
    {
        case "clear":
            _output.innerText = "";
            return "";
        default:
            return "error the given command doesn't exist in the current context\n";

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
