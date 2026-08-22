const express=require("express");
const path=require("path");
const fs=require("fs");
const { runAllChecks }=require("./engine/engine");
const app=express();
const PORT=process.env.PORT||5000;
app.use(express.json({limit:"1mb"}));
app.use(express.static(path.join(__dirname,"..","public")));
const DEMO_DIR=path.join(__dirname,"..","demo-sites");

app.get("/api/demos",(req,res)=> {
    const files=fs.readdirSync(DEMO_DIR).filter((f)=>f.endsWith(".html"));
    const demos=files.map((f)=> ({
        id:f.replace(".html",""),
        name:f.replace(".html","").replace(/-/g," "),
    }))
    res.json(demos);
});

app.get("/api/demos/:id",(req,res)=> {
    const filePath=path.join(DEMO_DIR,`${req.params.id}.html`);
    if(!fs.existsSync(filePath)){
        return res.status(404).json({error:"Demo not found"});
    }
    const html=fs.readFileSync(filePath,"utf-8");
    res.json({id:req.params.id,html});
});

app.post("/api/scan",(req,res)=> {
    const{content}=req.body;
    if(!content || typeof content!=="string" || content.trim().length===0){
        return res.status(400).json({error:"please provide some html or text content to scan"});
    }
    const report=runAllChecks(content);
    res.json(report);
});

app.listen(PORT,()=> {
    console.log(`\n the dark pattern auditor is running !`);
    console.log(`Open http://localhost:${PORT} in your browser\n`);
});
