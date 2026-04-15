const express = require('express');
const mongoose = require('mongoose');

const app = express();
app.use(express.json()); // علشان يقدر يقرأ الـ JSON من الـ Body

// الاتصال بقاعدة البيانات
mongoose.connect('mongodb://127.0.0.1:27017/task_db')
  .then(() => console.log('Connected to MongoDB...'))
  .catch(err => console.error('Could not connect to MongoDB...', err));

// تعريف الـ Schema والـ Model
const userSchema = new mongoose.Schema({
  name: String,
  age: Number,
  city: String
});

const User = mongoose.model('User', userSchema);

// تيسيت الـ Server (زي ما اتقال في المحاضرة)
app.get("/test", (req, res) => {
  res.send("Server is working ✅");
});

// 1. POST: إضافة مستخدم جديد
app.post('/users', async (req, res) => {
  try {
    const user = new User({
      name: req.body.name,
      age: req.body.age,
      city: req.body.city
    });
    const result = await user.save();
    res.status(201).send(result);
  } catch (error) {
    res.status(400).send(error.message);
  }
});

// 2. GET: عرض كل المستخدمين
app.get('/users', async (req, res) => {
  try {
    const users = await User.find();
    res.send(users);
  } catch (error) {
    res.status(500).send("Something went wrong");
  }
});

// 3. GET by ID: عرض مستخدم معين
app.get('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).send('User not found');
    res.send(user);
  } catch (error) {
    res.status(400).send("Invalid ID format");
  }
});

// 4. PATCH: تحديث بيانات مستخدم
app.patch('/users/:id', async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, {
      $set: req.body
    }, { new: true }); // new: true بترجع البيانات بعد التعديل

    if (!user) return res.status(404).send('User not found');
    res.send(user);
  } catch (error) {
    res.status(400).send("Update failed");
  }
});

// 5. DELETE: مسح مستخدم
app.delete('/users/:id', async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).send('User not found');
    res.send({ message: "User deleted successfully ✅" });
  } catch (error) {
    res.status(400).send("Delete failed");
  }
});

// تشغيل السيرفر على بورت 3000 أو 4000 لو فيه مشكلة
const port = 3000;
app.listen(port, () => console.log(`Listening on port ${port}...`));