const express = require("express");
const mysql = require('mysql2');
const cors = require("cors")
const multer = require('multer');

const app = express()
app.use(cors())

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

const db = mysql.createConnection({
    host: "mysql.stud.ntnu.no",
    user: "sigvefk_pu",
    password: "pu12345",
    database: "sigvefk_gruppe33"
})

const storage = multer.memoryStorage();

const upload = multer({ storage: storage });

app.get("/", (req, res)=> {
    return res.json("test");
})

app.get("/users", (req, res)=> {
    const sql = "SELECT * FROM users";
    db.query(sql, (err, data)=> {
        if(err) return res.json(err);
        return res.json(data);
    })
})

app.get("/users/:name", (req, res) => {
    const sql = `SELECT * FROM \`users\` WHERE \`UserName\` LIKE ?`;
    const values = [`${req.params.name}`];
    db.query(sql, values, (err, data) => {
        if (err) return res.json(err);
        return res.json(data);
    });
});

app.get("/users/id/:id", (req, res) => {
    const sql = `SELECT * FROM \`users\` WHERE \`UserID\` = ?`;
    const values = [`${req.params.id}`];
    db.query(sql, values, (err, data) => {
        if (err) return res.json(err);
        return res.json(data);
    });
});

app.get("/users/name/:id", (req, res) => {
    const sql = `SELECT UserName FROM \`users\` WHERE \`UserID\` = ?`;
    const values = [`${req.params.id}`];
    db.query(sql, values, (err, data) => {
        if (err) return res.json(err);
        return res.json(data);
    });
});

app.post("/users", (req, res) => {
    const { UserName, Password } = req.body;
    const sql = "INSERT INTO users (UserName, Password) VALUES (?, ?)";
    const values = [UserName, Password];
    db.query(sql, values, (err, result) => {
        if (err) return res.json(err);
        const insertedUser = {
            UserID: result.insertId,
            UserName,
            Password,
        };
        return res.json({ message: 'User created successfully', data: insertedUser });
    });
});

app.delete("/deleteuser/:id", (req, res) => {
    const sql = "DELETE FROM users WHERE UserID = ?";
    const values = [`${req.params.id}`];
    db.query(sql, values, (err, result) => {
        if (err) return res.json(err);
        if (result.affectedRows === 0) {
            return res.json({ message: 'No matching user found for deletion' });
        }
        return res.json({ message: 'User successfully deleted' });
    });
});

app.get("/activities", (req, res)=> {
    const sql = "SELECT * FROM activities";
    db.query(sql, (err, data)=> {
        if(err) return res.json(err);
        return res.json(data);
    })
})

app.get("/activities/search/:name", (req, res) => {
    const sql = `SELECT ActivityID, Name, Description, UserID, Players, Equipment, TimeUse, Timestamp FROM \`activities\` WHERE \`Name\` LIKE ?`;
    const values = [`%${req.params.name}%`];
    db.query(sql, values, (err, data) => {
        if (err) return res.json(err);
        return res.json(data);
    });
});

app.get("/activities/categories", (req, res) => {
    let sql = `
        SELECT DISTINCT a.*
        FROM activities a
        LEFT JOIN has_categories hc ON a.ActivityID = hc.ActivityID
        `;
    const values = [];
    if (req.query.searchTerm && req.query.searchTerm !== 'undefined') {
        sql += `WHERE a.Name LIKE ?`;
        values.push(`%${req.query.searchTerm}%`);
    }
    if (req.query.categoryIds) {
        const categoryIds = req.query.categoryIds.split(',');
        if (categoryIds.length > 0) {
            if (req.query.searchTerm && req.query.searchTerm !== 'undefined') {
                sql += ` AND hc.CategoryID IN (?)`;
            } else {
                sql += `WHERE hc.CategoryID IN (?)`;
            }
            values.push(categoryIds);
            sql += ` GROUP BY a.ActivityID`
            sql += ` HAVING COUNT(DISTINCT hc.CategoryID) = ?`;
            const length = categoryIds.length
            values.push(length);
        }
    }
    db.query(sql, values, (err, data) => {
        if (err) return res.json(err);
        return res.json(data);
    });
});

app.get("/activities/user/:id", (req, res) => {
    const sql = `SELECT * FROM \`activities\` WHERE \`UserID\` = ?`;
    const values = [`${req.params.id}`];
    db.query(sql, values, (err, data) => {
        if (err) return res.json(err);
        return res.json(data);
    });
});

app.get("/activities/id/:id", (req, res) => {
    const sql = `SELECT * FROM \`activities\` WHERE \`ActivityID\` = ?`;
    const values = [`${req.params.id}`];
    db.query(sql, values, (err, data) => {
        if (err) return res.json(err);
        return res.json(data);
    });
});

app.get("/activities/user/liked/:id", (req, res) => {
    const sql = `SELECT * FROM \`activities\` WHERE \`UserID\` = ?`;
    const values = [`${req.params.id}`];
    db.query(sql, values, (err, data) => {
        if (err) return res.json(err);
        return res.json(data);
    });
});

app.get("/activities/exists/:aid", (req, res) => {
    const sql = "SELECT COUNT(*) AS rowCount FROM activities WHERE ActivityID = ?";
    const values = [`${req.params.aid}`];
    db.query(sql, values, (err, data) => {
        if (err) return res.json(err);
        const rowCount = data[0].rowCount;
        const exists = rowCount > 0;
        return res.json({ exists });
    });
});

app.post("/activities", upload.single('Image'), (req, res) => {
    const { Name, Description, User, Players, Equipment, TimeUse, Categories } = req.body;
    const categoryIds = JSON.parse(Categories).map(id => parseInt(id));
    const imageBuffer = req.file ? req.file.buffer : null;
    const activitySql = "INSERT INTO activities (Name, Description, UserID, Players, Equipment, TimeUse, Image) VALUES (?, ?, ?, ?, ?, ?, ?)";
    const activityValues = [Name, Description, User, Players, Equipment, TimeUse, imageBuffer];
    db.beginTransaction((err) => {
        if (err) return res.json(err);
        db.query(activitySql, activityValues, (err, result) => {
            if (err) {
                db.rollback(() => {
                    res.json(err);
                });
                return;
            }
            const activityID = result.insertId;
            const categorySql = "INSERT INTO has_categories (CategoryID, ActivityID) VALUES ?";
            const categoryValues = categoryIds.map(CategoryID => [CategoryID, activityID]);
            db.query(categorySql, [categoryValues], (err, result) => {
                if (err) {
                    db.rollback(() => {
                        res.json(err);
                    });
                    return;
                }
                db.commit((err) => {
                    if (err) {
                        db.rollback(() => {
                            res.json(err);
                        });
                        return;
                    }
                    const insertedActivity = {
                        ActivityID: activityID,
                        Name,
                        Description,
                        User,
                        Players,
                        Equipment,
                        TimeUse,
                        Image: imageBuffer,
                        Categories: Categories
                    };
                    return res.json({ message: 'Activity created successfully', data: insertedActivity });
                });
            });
        });
    });
});

app.delete("/deleteactivity/:id", (req, res) => {
    const sql = "DELETE FROM activities WHERE ActivityID = ?";
    const values = [`${req.params.id}`];
    db.query(sql, values, (err, result) => {
        if (err) return res.json(err);
        if (result.affectedRows === 0) {
            return res.json({ message: 'No matching activity found for deletion' });
        }
        return res.json({ message: 'Activity successfully deleted' });
    });
});

app.get("/favorites/:id", (req, res) => {
    const sql = `
        SELECT a.ActivityID
        FROM activities AS a
        JOIN favorites AS f ON a.ActivityID = f.ActivityID
        WHERE f.UserID = ?;
    `;
    const values = [`${req.params.id}`];
    db.query(sql, values, (err, data) => {
        if (err) return res.json(err);
        return res.json(data);
    });
});

app.get("/favorites/user/:id", (req, res) => {
    const sql = `
        SELECT *
        FROM activities AS a
        JOIN favorites AS f ON a.ActivityID = f.ActivityID
        WHERE f.UserID = ?;
    `;
    const values = [`${req.params.id}`];
    db.query(sql, values, (err, data) => {
        if (err) return res.json(err);
        return res.json(data);
    });
});

app.get("/favorites/:uid/:aid", (req, res) => {
    const sql = "SELECT ActivityID FROM favorites WHERE UserID = ? AND ActivityID = ?";
    const values = [`${req.params.uid}`, `${req.params.aid}`];
    db.query(sql, values, (err, data) => {
        if (err) return res.json(err);
        return res.json(data);
    });
});

app.post("/favorite", (req, res) => {
    const { UserID, ActivityID } = req.body;
    const sql = "INSERT INTO favorites (UserID, ActivityID) VALUES (?, ?)";
    const values = [UserID, ActivityID];
    db.query(sql, values, (err, result) => {
        if (err) return res.json(err);
        const insertedFavorite = {
            UserID,
            ActivityID,
        };
        return res.json({ message: 'Activity successfully favorited', data: insertedFavorite });
    });
});

app.delete("/favorite", (req, res) => {
    const { UserID, ActivityID } = req.body;
    const sql = "DELETE FROM favorites WHERE UserID = ? AND ActivityID = ?";
    const values = [UserID, ActivityID];
    db.query(sql, values, (err, result) => {
        if (err) return res.json(err);
        if (result.affectedRows === 0) {
            return res.json({ message: 'No matching favorite found for deletion' });
        }
        return res.json({ message: 'Favorite successfully removed' });
    });
});

app.get("/queues/user/:id", (req, res) => {
    const sql = `SELECT * FROM \`queues\` WHERE \`UserID\` = ?`;
    const values = [`${req.params.id}`];
    db.query(sql, values, (err, data) => {
        if (err) return res.json(err);
        return res.json(data);
    });
});

app.get("/queues/queue/:id", (req, res) => {
    const sql = `SELECT * FROM \`queues\` WHERE \`QueueID\` = ?`;
    const values = [`${req.params.id}`];
    db.query(sql, values, (err, data) => {
        if (err) return res.json(err);
        return res.json(data);
    });
});

app.get("/queues/activities/:id", (req, res) => {
    const sql = `
        SELECT a.*
        FROM activities AS a
        JOIN queues_activities AS qa ON a.ActivityID = qa.ActivityID
        WHERE qa.QueueID = ?;
        `;
    const values = [`${req.params.id}`];
    db.query(sql, values, (err, data) => {
        if (err) return res.json(err);
        return res.json(data);
    });
});

app.post("/queues", (req, res) => {
    const { Title, UserID } = req.body;
    const sql = "INSERT INTO queues (Title, UserID) VALUES (?, ?)";
    const values = [Title, UserID];
    db.query(sql, values, (err, result) => {
        if (err) return res.json(err);
        const insertedQueue = {
            QueueID: result.insertId,
            Title,
            UserID,
        };
        return res.json({ message: 'Queue successfully created', data: insertedQueue });
    });
});

app.post("/queues/add", (req, res) => {
    const { QueueID, ActivityID } = req.body;
    const sql = "INSERT INTO queues_activities (QueueID, ActivityID) VALUES (?, ?)";
    const values = [QueueID, ActivityID];
    db.query(sql, values, (err, result) => {
        if (err) return res.json(err);
        const insertedA = {
            QueueID,
            ActivityID,
        };
        return res.json({ message: 'Activity successfully added to queue', data: insertedA });
    });
});

app.delete("/deleteQueue", (req, res) => {
    const { QueueID } = req.body;
    const sql = "DELETE FROM queues WHERE QueueID = ?";
    const values = [QueueID];
    db.query(sql, values, (err, result) => {
        if (err) return res.json(err);
        if (result.affectedRows === 0) {
            return res.json({ message: 'No matching queue found for deletion' });
        }
        return res.json({ message: 'Queue successfully removed' });
    });
});

app.delete("/queues/remove", (req, res) => {
    const { QueueID, ActivityID } = req.body;
    const sql = "DELETE FROM queues_activities WHERE QueueID = ? AND ActivityID = ?";
    const values = [QueueID, ActivityID];
    db.query(sql, values, (err, result) => {
        if (err) return res.json(err);
        if (result.affectedRows === 0) {
            return res.json({ message: 'No matching row found for deletion' });
        }
        return res.json({ message: 'Activity successfully removed from queue' });
    });
});

app.get("/likes/:id", (req, res) => {
    const sql = `
        SELECT COUNT(*) AS LikeCount
        FROM likes
        WHERE ActivityID = ?;
        `;
    const values = [req.params.id];
    db.query(sql, values, (err, data) => {
        if (err) return res.json(err);
        return res.json(data);
    });
});

app.get("/likes/user/:id", (req, res) => {
    const sql = `
        SELECT activities.*
        FROM activities
        JOIN likes ON activities.ActivityID = likes.ActivityID
        JOIN users ON likes.UserID = users.UserID
        WHERE users.UserID = ?;
        `;
    const values = [req.params.id];
    db.query(sql, values, (err, data) => {
        if (err) return res.json(err);
        return res.json(data);
    });
});

app.post("/like", (req, res) => {
    const { UserID, ActivityID } = req.body;
    const sql = "INSERT INTO likes (UserID, ActivityID) VALUES (?, ?)";
    const values = [UserID, ActivityID];
    db.query(sql, values, (err, result) => {
        if (err) return res.json(err);
        const insertedLike = {
            UserID,
            ActivityID,
        };
        return res.json({ message: 'Activity successfully liked', data: insertedLike });
    });
});

app.delete("/like", (req, res) => {
    const { UserID, ActivityID } = req.body;
    const sql = "DELETE FROM likes WHERE UserID = ? AND ActivityID = ?";
    const values = [UserID, ActivityID];
    db.query(sql, values, (err, result) => {
        if (err) return res.json(err);
        if (result.affectedRows === 0) {
            return res.json({ message: 'No matching like found for deletion' });
        }
        return res.json({ message: 'Like successfully removed' });
    });
});

app.get("/comments/activity/:id", (req, res) => {
    const sql = `SELECT * FROM \`comments\` WHERE \`ActivityID\` = ?`;
    const values = [`${req.params.id}`];
    db.query(sql, values, (err, data) => {
        if (err) return res.json(err);
        return res.json(data);
    });
});

app.get("/comments/user/:id", (req, res) => {
    const sql = `SELECT * FROM \`comments\` WHERE \`UserID\` = ?`;
    const values = [`${req.params.id}`];
    db.query(sql, values, (err, data) => {
        if (err) return res.json(err);
        return res.json(data);
    });
});

app.post("/comment", (req, res) => {
    const { UserID, ActivityID, Comment } = req.body;
    const sql = "INSERT INTO comments (UserID, ActivityID, Comment) VALUES (?, ?, ?)";
    const values = [UserID, ActivityID, Comment];
    db.query(sql, values, (err, result) => {
        if (err) return res.json(err);
        const insertedComment = {
            CommentID: result.insertId,
            UserID,
            ActivityID,
            Comment,
        };
        return res.json({ message: 'Comment successfully created', data: insertedComment });
    });
});

app.delete("/deletecomment/:id", (req, res) => {
    const sql = "DELETE FROM comments WHERE CommentID = ?";
    const values = [`${req.params.id}`];
    db.query(sql, values, (err, result) => {
        if (err) return res.json(err);
        if (result.affectedRows === 0) {
            return res.json({ message: 'No matching comment found for deletion' });
        }
        return res.json({ message: 'Comment successfully deleted' });
    });
});

app.delete("/deletecomments/user/:id", (req, res) => {
    const sql = "DELETE FROM comments WHERE UserID = ?";
    const values = [`${req.params.id}`];
    db.query(sql, values, (err, result) => {
        if (err) return res.json(err);
        if (result.affectedRows === 0) {
            return res.json({ message: 'No matching comments found for deletion' });
        }
        return res.json({ message: 'Comments successfully deleted' });
    });
});

app.delete("/deletecomments/activity/:id", (req, res) => {
    const sql = "DELETE FROM comments WHERE ActivityID = ?";
    const values = [`${req.params.id}`];
    db.query(sql, values, (err, result) => {
        if (err) return res.json(err);
        if (result.affectedRows === 0) {
            return res.json({ message: 'No matching comments found for deletion' });
        }
        return res.json({ message: 'Comments successfully deleted' });
    });
});

app.get("/ratings/activity/:id", (req, res) => {
    const sql = `
        SELECT
        AVG(Rating) AS AverageRating
        FROM ratings
        WHERE ActivityID = ?;
        `;
    const values = [`${req.params.id}`];
    db.query(sql, values, (err, result) => {
        if (err) return res.json(err);
        return res.json(result);
    });
});

app.get("/ratings/activity/comments/:id", (req, res) => {
    const sql = `
        SELECT r.*, u.UserName as UserName
        FROM ratings r
        JOIN users u ON r.UserID = u.UserID
        WHERE r.ActivityID = ?
        `;
    const values = [req.params.id];
    db.query(sql, values, (err, result) => {
        if (err) return res.json(err);
        return res.json(result);
    });
});

app.get("/ratings/exists/:uid/:aid", (req, res) => {
    const sql = "SELECT COUNT(*) AS rowCount FROM ratings WHERE UserID = ? AND ActivityID = ?";
    const values = [`${req.params.uid}`, `${req.params.aid}`];
    db.query(sql, values, (err, data) => {
        if (err) return res.json(err);
        const rowCount = data[0].rowCount;
        const exists = rowCount > 0;
        return res.json({ exists });
    });
});

app.get("/ratings/user/:id", (req, res) => {
    const sql = `
      SELECT ratings.*, activities.Name as ActivityName
      FROM ratings
      JOIN activities ON ratings.ActivityID = activities.ActivityID
      WHERE ratings.UserID = ?
    `;
    const values = [`${req.params.id}`];
    db.query(sql, values, (err, result) => {
      if (err) return res.json(err);
      return res.json(result);
    });
  });

app.post("/rate", (req, res) => {
    const { UserID, ActivityID, Rating, Comment } = req.body;
    const sql = "INSERT INTO ratings (UserID, ActivityID, Rating, Comment) VALUES (?, ?, ?, ?)";
    const values = [UserID, ActivityID, Rating, Comment];
    db.query(sql, values, (err, result) => {
        if (err) return res.json(err);
        const insertedRating = {
            UserID,
            ActivityID,
            Rating,
            Comment,
        };
        return res.json({ message: 'Activity successfully rated', data: insertedRating });
    });
});

app.delete("/unrate", (req, res) => {
    const { UserID, ActivityID } = req.body;
    const sql = "DELETE FROM ratings WHERE UserID = ? AND ActivityID = ?";
    const values = [UserID, ActivityID];
    db.query(sql, values, (err, result) => {
        if (err) return res.json(err);
        if (result.affectedRows === 0) {
            return res.json({ message: 'No matching rating found for deletion' });
        }
        return res.json({ message: 'Rating successfully removed' });
    });
});

app.get("/allreports", (req, res) => {
    const sqlReports = "SELECT * FROM reports";
    const sqlRatingsReports = "SELECT rr.ReportID, rr.UserID_Owner, u.UserName, rr.UserID_Reporter, rr.ActivityID, rr.Title, rr.Description, rr.Timestamp, r.Rating, r.Comment, r.Timestamp as Rating_Timestamp FROM ratings_reports rr INNER JOIN ratings r ON rr.UserID_Owner = r.UserID AND rr.ActivityID = r.ActivityID INNER JOIN users u ON rr.UserID_Owner = u.UserID";
    db.query(sqlReports, (err1, reportsData) => {
        if (err1) return res.json(err1);
        db.query(sqlRatingsReports, (err2, ratingsReportsData) => {
            if (err2) return res.json(err2);
            const combinedData = {
                reports: reportsData,
                ratingsReports: ratingsReportsData
            };
            return res.json(combinedData);
        });
    });
});

app.get("/reports", (req, res)=> {
    const sql = "SELECT * FROM reports";
    db.query(sql, (err, data)=> {
        if(err) return res.json(err);
        return res.json(data);
    })
})

app.post("/reports", (req, res) => {
    const { UserID, ActivityID, Title, Description } = req.body;
    const sql = "INSERT INTO reports (UserID, ActivityID, Title, Description) VALUES (?, ?, ?, ?)";
    const values = [UserID, ActivityID, Title, Description];
    db.query(sql, values, (err, result) => {
        if (err) return res.json(err);
        const insertedReport = {
            ReportID: result.insertId,
            UserID,
            ActivityID,
            Title,
            Description,
        };
        return res.json({ message: 'Report successfully created', data: insertedReport });
    });
});

app.delete("/deletereport/:id", (req, res) => {
    const sql = "DELETE FROM reports WHERE ReportID = ?";
    const values = [`${req.params.id}`];
    db.query(sql, values, (err, result) => {
        if (err) return res.json(err);
        if (result.affectedRows === 0) {
            return res.json({ message: 'No matching report found for deletion' });
        }
        return res.json({ message: 'Report successfully deleted' });
    });
});

app.delete("/deletereports/user/:id", (req, res) => {
    const sql = "DELETE FROM reports WHERE UserID = ?";
    const values = [`${req.params.id}`];
    db.query(sql, values, (err, result) => {
        if (err) return res.json(err);
        if (result.affectedRows === 0) {
            return res.json({ message: 'No matching reports found for deletion' });
        }
        return res.json({ message: 'Reports successfully deleted' });
    });
});

app.delete("/deletereports/activity/:id", (req, res) => {
    const sql = "DELETE FROM reports WHERE ActivityID = ?";
    const values = [`${req.params.id}`];
    db.query(sql, values, (err, result) => {
        if (err) return res.json(err);
        if (result.affectedRows === 0) {
            return res.json({ message: 'No matching reports found for deletion' });
        }
        return res.json({ message: 'Reports successfully deleted' });
    });
});

app.get("/ratingsreports", (req, res) => {
    const sql = "SELECT rr.ReportID, rr.UserID_Owner, u.UserName, rr.UserID_Reporter, rr.ActivityID, rr.Title, rr.Description, rr.Status, rr.Timestamp AS Report_Timestamp, r.Rating, r.Comment, r.Timestamp as Rating_Timestamp FROM ratings_reports rr INNER JOIN ratings r ON rr.UserID_Owner = r.UserID AND rr.ActivityID = r.ActivityID INNER JOIN users u ON rr.UserID_Owner = u.UserID";
    db.query(sql, (err, data) => {
        if (err) return res.json(err);
        return res.json(data);
    });
});

app.post("/ratingsreports", (req, res) => {
    const { UserID_Owner, UserID_Reporter, ActivityID, Title, Description } = req.body;
    const sql = "INSERT INTO ratings_reports (UserID_Owner, UserID_Reporter, ActivityID, Title, Description) VALUES (?, ?, ?, ?, ?)";
    const values = [UserID_Owner, UserID_Reporter, ActivityID, Title, Description];
    db.query(sql, values, (err, result) => {
        if (err) return res.json(err);
        const insertedReport = {
            ReportID: result.insertId,
            UserID_Owner,
            UserID_Reporter,
            ActivityID,
            Title,
            Description,
        };
        return res.json({ message: 'Report successfully created', data: insertedReport });
    });
});

app.delete("/deleteratingsreport/:id", (req, res) => {
    const sql = "DELETE FROM ratings_reports WHERE ReportID = ?";
    const values = [`${req.params.id}`];
    db.query(sql, values, (err, result) => {
        if (err) return res.json(err);
        if (result.affectedRows === 0) {
            return res.json({ message: 'No matching report found for deletion' });
        }
        return res.json({ message: 'Report successfully deleted' });
    });
});

app.get("/categories", (req, res)=> {
    const sql = "SELECT * FROM categories";
    db.query(sql, (err, data)=> {
        if(err) return res.json(err);
        return res.json(data);
    })
})

app.put("/users/:id", (req, res) => {
    const userID = req.params.id;
    const { Password } = req.body;
    const sql = "UPDATE users SET Password = ? WHERE UserID = ?";
    const values = [Password, userID];
    db.query(sql, values, (err, result) => {
        if (err) return res.json(err);
        if (result.affectedRows === 0) {
            return res.json({ message: 'No matching row found for update' });
        }
        const updatedUser = {
            UserID: userID,
            Password,
        };
        return res.json({ message: 'Password updated successfully', data: updatedUser });
    });
});

app.put("/activities/:id", upload.single('Image'), (req, res) => {
    const activityID = req.params.id;
    const { Name, Description, Players, Equipment, TimeUse } = req.body;
    const imageBuffer = req.file ? req.file.buffer : null;
    const updateFields = [];
    const values = [];
    if (Name) {
        updateFields.push("Name = ?");
        values.push(Name);
    }
    if (Description) {
        updateFields.push("Description = ?");
        values.push(Description);
    }
    if (Players) {
        updateFields.push("Players = ?");
        values.push(Players);
    }
    if (Equipment) {
        updateFields.push("Equipment = ?");
        values.push(Equipment);
    }
    if (TimeUse) {
        updateFields.push("TimeUse = ?");
        values.push(TimeUse);
    }
    if (imageBuffer) {
        updateFields.push("Image = ?");
        values.push(imageBuffer);
    }
    if (Tags) {
        updateFields.push("Tags = ?");
        values.push(Tags);
    }
    const sql = `UPDATE activities SET ${updateFields.join(', ')} WHERE ActivityID = ?`;
    values.push(activityID);
    db.query(sql, values, (err, result) => {
        if (err) return res.json(err);
        if (result.affectedRows === 0) {
            return res.json({ message: 'No matching activity found for update' });
        }
        const updatedActivity = {
            ActivityID: activityID,
            Name,
            Description,
            Players,
            Equipment,
            TimeUse,
            Image: imageBuffer,
            Tags,
        };
        return res.json({ message: 'Activity updated successfully', data: updatedActivity });
    });
});

app.put("/comments/:id", (req, res) => {
    const commentID = req.params.id;
    const { Comment } = req.body;
    const sql = "UPDATE comments SET Comment = ? WHERE CommentID = ?";
    const values = [Comment, commentID];
    db.query(sql, values, (err, result) => {
        if (err) return res.json(err);
        if (result.affectedRows === 0) {
            return res.json({ message: 'No matching row found for update' });
        }
        const updatedComment = {
            CommentID: commentID,
            Comment,
        };
        return res.json({ message: 'Comment updated successfully', data: updatedComment });
    });
});

app.put("/queues/:id", (req, res) => {
    const { Title } = req.body;
    const sql = "UPDATE queues SET Title = ? WHERE QueueID = ?";
    const values = [Title, `${req.params.id}`];
    db.query(sql, values, (err, result) => {
        if (err) return res.json(err);
        if (result.affectedRows === 0) {
            return res.json({ message: 'No matching row found for update' });
        }
        const updatedQueue = {
            QueueID: queueID,
            Title,
        };
        return res.json({ message: 'Queue title updated successfully', data: updatedQueue });
    });
});

app.put("/ratings/rating/:activityId/:userId", (req, res) => {
    const activityID = req.params.activityId;
    const userID = req.params.userId;
    const { Rating } = req.body;
    const sql = "UPDATE ratings SET Rating = ? WHERE ActivityID = ? AND UserID = ?";
    const values = [Rating, activityID, userID];
    db.query(sql, values, (err, result) => {
        if (err) return res.json(err);
        if (result.affectedRows === 0) {
            return res.json({ message: 'No matching row found for update' });
        }
        const updatedRating = {
            ActivityID: activityID,
            UserID: userID,
            Rating,
        };

        return res.json({ message: 'Rating updated successfully', data: updatedRating });
    });
});

app.put("/ratings/comment/:activityId/:userId", (req, res) => {
    const activityID = req.params.activityId;
    const userID = req.params.userId;
    const { Comment } = req.body;
    const sql = "UPDATE ratings SET Comment = ? WHERE ActivityID = ? AND UserID = ?";
    const values = [Comment, activityID, userID];
    db.query(sql, values, (err, result) => {
        if (err) return res.json(err);
        if (result.affectedRows === 0) {
            return res.json({ message: 'No matching row found for update' });
        }
        const updatedRating = {
            ActivityID: activityID,
            UserID: userID,
            Comment,
        };
        return res.json({ message: 'Comment updated successfully', data: updatedRating });
    });
});

app.put("/ratings/both/:activityId/:userId", (req, res) => {
    const activityID = req.params.activityId;
    const userID = req.params.userId;
    const { Comment, Rating } = req.body;
    const sql = "UPDATE ratings SET Comment = ?, Rating = ? WHERE ActivityID = ? AND UserID = ?";
    const values = [Comment, Rating, activityID, userID];
    db.query(sql, values, (err, result) => {
        if (err) return res.json(err);
        if (result.affectedRows === 0) {
            return res.json({ message: 'No matching row found for update' });
        }
        const updatedRating = {
            ActivityID: activityID,
            UserID: userID,
            Comment,
            Rating,
        };
        return res.json({ message: 'Comment updated successfully', data: updatedRating });
    });
});

app.listen(8081, ()=> {
    console.log("listening")
})