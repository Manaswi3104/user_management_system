const express = require('express');
const router = express.Router();
const User = require('../models/users');
const multer = require('multer');
const fs = require('fs')

var storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "./uploads"); // folder path
  },
  filename: function (req, file, cb) {
    cb(null, file.fieldname+"_"+Date.now() + "_" + file.originalname);
  },
});

var upload = multer({
    storage: storage,
}).single("image");


//Insert a user into database route
router.post("/add", upload, async (req, res) => {
  try {
    const user = new User({
      name: req.body.name,
      email: req.body.email,
      phone: req.body.phone,
      image: req.file.filename,
    });

    await user.save(); // <-- async/await (no callback!)

    req.session.message = {
      type: "success",
      message: "User added successfully",
    };

    res.redirect("/");
  } catch (err) {
    res.json({ message: err.message, type: "danger" });
  }
});

/*
router.post("/add", upload, (req, res)=> {
    const user= new User({
      name: req.body.name,
      email: req.body.email,
      phone: req.body.phone,
      image: req.file.filename,
    });
    user.save((err) => {
        if(err){
            res.json({message: err.message, type: "danger"});
        }else{
            req.session.message = {
                type: "success",
                message: "User added successfully"
            };
            res.redirect("/");
        }
    });
 } );
*/

router.get("/", async (req, res) => {
  try {
    const users = await User.find();
    res.render("index", {
      title: "Home Page",
      users: users,
    });
  } catch (err) {
    res.json({ message: err.message });
  }
});

/*router.get("/", (req, res) => {
   User.find().exec((err, users) => {
    if(err){
      res.json({ message: err.message });
    } else {
      res.render('index', {
        title: 'Home Page',
        users: users,
      });
    }
   });
});*/

router.get("/add", (req, res) => {
    res.render("add_users", { title: "Add Users" });
});

//edit an user route
// Edit a user route
router.get("/edit/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const user = await User.findById(id);

    if (!user) {
      // if user not found
      return res.redirect("/");
    }

    res.render("edit_users", {
      title: "Edit User",
      user: user,
    });

  } catch (err) {
    console.error(err);
    res.redirect("/");
  }
});


// Update user route
router.post("/update/:id", upload, async (req, res) => {
  try {
    let id = req.params.id;
    let new_image = "";

    if (req.file) {
      new_image = req.file.filename;
      try {
        fs.unlinkSync("./uploads/" + req.body.old_image);
      } catch (err) {
        console.log(err);
      }
    } else {
      new_image = req.body.old_image;
    }

    await User.findByIdAndUpdate(id, {
      name: req.body.name,
      email: req.body.email,
      phone: req.body.phone,
      image: new_image,
    });

    req.session.message = {
      type: "success",
      message: "User updated successfully!",
    };

    res.redirect("/");

  } catch (err) {
    res.json({ message: err.message, type: "danger" });
  }
});

// Delete user route
router.get("/delete/:id", async (req, res) => {
  try {
    let id = req.params.id;
    const result = await User.findByIdAndDelete(id);

    if (result && result.image != "") {
      try {
        fs.unlinkSync("./uploads/" + result.image);
      } catch (err) {
        console.log(err);
      }
    }

    req.session.message = {
      type: "info",
      message: "User deleted successfully!",
    };

    res.redirect("/");
  } catch (err) {
    res.json({ message: err.message });
  }
});


module.exports = router;