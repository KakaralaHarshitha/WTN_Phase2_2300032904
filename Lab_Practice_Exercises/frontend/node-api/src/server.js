import express from 'express';
import cors from 'cors';
const app = express();
app.use(cors()); app.use(express.json());
const students = [{ id: 1, name: 'Harshitha', department: 'CSE' }];
app.get('/health', (_req,res)=>res.json({status:'UP'}));
app.get('/api/students', (_req,res)=>res.json(students));
app.post('/api/students',(req,res)=>{
  if(!req.body.name) return res.status(400).json({message:'Name is required'});
  const student={id:students.length+1,...req.body};students.push(student);res.status(201).json(student);
});
app.listen(3001,()=>console.log('Node API running at http://localhost:3001'));
