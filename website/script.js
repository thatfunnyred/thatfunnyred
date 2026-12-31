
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

            handleArrowHistory("save", cmdl);

            cmdl = "";
            break;
        case "ArrowUp":
            handleArrowHistory("up");
            break;
        case "ArrowDown":
            handleArrowHistory("down");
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

    args = args.filter(arg => arg != "");

    switch(args[0].toLowerCase())
    {
        case "clear":
            _output.innerText = "";
            return "";
        case "help":
            return "<pre class='log'>cd                       change directory with this command </pre> <pre class='log'>ls                        list the files ain the current directory </pre> <pre class='log'>nano                    access files with this command </pre>\n";
        case "ls":
            return "<pre class='log'>" + handleDir("ls", args.length > 1 ? args[1] : "") + "</pre>";
        case "cd":
            return handleDir("cd", args.length > 1 ? args[1] : "");
        case "nano":
            if(args.length == 1) return "<p class='error'>error no path to file was provided.</p>\n";
            return handleFile(args[1]);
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

function handleFile(file_path)
{
    const filePathArr = file_path.split("/");
    const fileURL = listDir(filePathArr, false, dir[dir.length - 1]);

    if(!fileURL) return `<p class='error'>couldn't resolve a file at ${file_path}</p>`;

    loadURL(fileURL);

    return `<p class='log'>redirecting to ${fileURL}...</p>`;
}

function handleDir(work, dir_name)
{
    let list;

    switch(work)
    {
        case "ls":
            
            list = listDir(dir_name ? dir_name.split("/") : dir, true, dir[dir.length - 1]);

            if(!dir_name && dir.length > 1) list = listDir([dir[dir.length - 1]], true, dir[dir.length - 2]);

            if(list[1].length == 0)
            {
                return "<p class='error'>No files or directory found in the given directory.</p>";
            }

            if(list[1][0] == "nodirectoryfound")
            {
                return `<p class='error'>No directory found with the name ${dir_name}.</p>`;
            }

            let strList = "";
            for(let i = 0; i < list[1].length; i++)
            {
                strList += list[1][i] + "       ";
            }
            
            return strList;
        case "cd":

            list = listDir(dir_name ? dir_name.split("/") : dir, true, dir[dir.length - 1]);


            if(!dir_name)
            {
                return "<p class='warning'>please specify a directory to go to.</p>\n";
            }

            if(!list[0] || list[1][0] == "nodirectoryfound")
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

let arrowHistory = [];
let currentHistoryKey = 0;

function handleArrowHistory(work, cmd = "")
{
    switch(work)
    {
        case "up":
            if(arrowHistory.length == 0 || currentHistoryKey == 0) break; 
            
            currentHistoryKey--;
            cmdl = arrowHistory[currentHistoryKey];

            break;
        case "down":
            if(arrowHistory.length == 0 || currentHistoryKey >= arrowHistory.length - 1) break;
            
            currentHistoryKey++;
            cmdl = arrowHistory[currentHistoryKey];
            break;
        case "save":
            arrowHistory.pop();
            arrowHistory.push(cmd, "");
            handleArrowHistory("reset-current");
            break;
        case "reset-current":
            currentHistoryKey = arrowHistory.length - 1;
            break;
    }
}


const _root = ["/about", "/projects", "/contact", "/cv"];
const _projects = ["/devnagri", "/makedoc", "/timetoshine", "/algae"];
let _devnagri, _makedoc, _timetoshine, _algae;
_devnagri = _makedoc = _timetoshine = _algae = ["github.exe", "readme.md"];

const _parents = {"~": ["~", _root], "about": ["~", _root], "cv": ["~", _root], "contact": ["~", _root], "projects": ["~", _root], "devnagri": ["projects", _projects], "makedoc": ["projects", _projects], "timetoshine": ["projects", _projects], "algae": ["projects", _projects], };

const _github = {
        "devnagri": "https://github.com/thatfunnyred/devnagri",
        "makedoc": "https://github.com/thatfunnyred/makedoc",
        "timetoshine": "https://github.com/thatfunnyred/crank-down",
        "algae": "https://github.com/thatfunnyred/algae"
        };

const _docs = {
        "devnagri": "https://github.com/thatfunnyred/devnagri/blob/main/README.md",
        "makedoc": "https://github.com/thatfunnyred/makedoc/blob/main/README.md",
        "timetoshine": "https://github.com/thatfunnyred/crank-down/blob/main/readme.md",
        "algae": "https://github.com/thatfunnyred/algae/blob/main/README.md"
        };

function listDir(path, isDir, lastDir)
{
    let isParented = false;
    let outputDir = [];

    switch(path[0])
    {
        case "..":
            if(lastDir == "~") break; 

            isParented = true;
            outputDir = _parents[lastDir][1];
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
        case "makedoc":
            isParented = lastDir == "projects";
            outputDir = _makedoc;
            break;
        case "timetoshine":
            isParented = lastDir == "projects";
            outputDir = _timetoshine;
            break;
        case "algae":
            isParented = lastDir == "projects";
            outputDir = _algae;
            break;
        case "github.exe":
            if(!isDir)
            {
                return _github[lastDir];   
            }
            break;
        case "readme.md":
            if(!isDir)
            {
                return _docs[lastDir];
            }
            break;
        case "contact":
            isParented = lastDir == "~";
            outputDir = [];
            break;
        case "cv":
            isParented = lastDir == "~";
            outputDir = [];
            break;
        default:
            isParented = false;
            outputDir = [];
            break;
    }
    
    if(path.length > 1 && isParented)
    {
        const parentDir = path[0] == ".." ? _parents[lastDir][0] : path[0];
        return listDir(path.slice(1), isDir, parentDir);
    }

    if(!isDir)
    {
        return "";
    }

    return [isParented, isParented ? outputDir : ["nodirectoryfound"]];
}

function loadURL(url) {
  const _link = document.createElement('a');
  _link.href = url;
  _link.target = '_blank';
  _link.rel = 'noopener noreferrer';
  
  document.body.appendChild(_link);
  _link.click();
  _link.remove();
}
