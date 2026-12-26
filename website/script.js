
const _container = document.querySelector(".container");
const _input = document.querySelector(".input");
const _input_prefix = document.querySelector(".input-prefix");
const _output = document.querySelector(".output");

const _ignore_keys = ["Control", "Alt", "Meta", "Tab", "Shift"];

let cmdl = "";
let dir = ["~"];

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

    
    let formattedPath = "";
    for(let i = 0; i < dir.length; i++)
    {
        formattedPath += dir[i] + "/";
    }


    _output.innerHTML += `<div class='input-container'><pre class='input-prefix'>[red@visitor <span class='tint'>${formattedPath}</span>]$ </pre><p> ${cmd} </p></div>\n`;

    const result = parseCMD(cmd);

    _output.innerHTML += result;
    
    _container.scrollTo(0, _output.scrollHeight);

    _output.style.margin = !_output.innerHTML ? "0px" : "16px 0";
}

function parseCMD(cmd)
{
    let args = cmd.split(" ");

    switch(args[0].toLowerCase())
    {
        case "clear":
            _output.innerText = "";
            return "";
        case "help":
            return "<pre class='log'>cd                       change directory with this command </pre> <pre class='log'>ls                       list the files ain the current directory </pre> <pre class='log'>git status               list the files ain the current directory </pre>\n";
        case "ls":
            return "<pre class='log'>" + handleDir("ls", args.length > 1 ? args[1] : "") + "</pre>";
        case "cd":
            return handleDir("cd", args.length > 1 ? args[1] : "");
        default:
            return "<p class='error'>error the given command doesn't exist in the current context.</p>\n";
    }
}

let inputAnimState = false;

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

function handleDir(work, dir_name)
{
    
    const list = listDir(dir_name ? dir_name.split("/") : dir, dir[dir.length - 1]);

    switch(work)
    {
        case "ls":

            let strList = "";
            for(let i = 0; i < list[1].length; i++)
            {
                strList += list[1][i] + "       ";
            }
            
            return strList;
        case "cd":
            if(!dir_name)
            {
                return "<p class='warning'>please specify a directory to go to.</p>\n";
            }

            if(!list[0])
            {
               return "<p class='error'>error the given directory or file doesn't exist.</p>\n";
            }
            
            const specifiedPath = dir_name.split("/");
            for(let i = 0; i < specifiedPath.length; i++)
            {
                if(specifiedPath[i] == "..")
                {
                    dir.pop();
                }else{
                    dir.push(specifiedPath[i]);
                }

            }

            let formattedPath = "";
            for(let i = 0; i < dir.length; i++)
            {
                formattedPath += dir[i] + "/";
            }

            _input_prefix.innerHTML = `[red@visitor <span class="tint">${formattedPath}</span>]$ `;

            return "<p class='log'></p>";
        default:
            break;
    }

    return "";
}


const _root = ["/about", "/projects", "/contact", "/cv"];
const _projects = ["/devnagri", "/makedoc", "/thanksforwaiting", "/algae"];
const _devnagri = ["github", "docs"];

const _parents = {"~": ["~", _root], "about": ["~", _root], "projects": ["~", _projects], "devnagri": ["projects", _projects]};

function listDir(path, lastDir)
{
    let isParented = false;
    let outputDir = [];

    console.log(path, lastDir);

    switch(path[0])
    {
        case "..":
            if(lastDir == "~") break; 

            isParented = true;
            outputDir = _parents[lastDir][1]; // FIX: projects/../ 
            break;
        case "~":
            isParented = lastDir == "~"; 
            outputDir = _root;
            break;
        case "about":
            isParented = lastDir == "~"; 
            outputDir = [];
            break;
        case "projects": 
            isParented = lastDir == "~"; 
            outputDir = _projects;
            break;
        case "devnagri":
            isParented = lastDir == "projects";
            outputDir = _devnagri;
            break;
        default:
            isParented = false;
            outputDir = [];
            break;
    }
    
    if(path.length > 1)
    {
        const parentDir = path[0] == ".." ? _parents[lastDir][0] : path[0];
        return listDir(path.slice(1), parentDir);
    }
    
    return [isParented, isParented ? outputDir : []];
}
