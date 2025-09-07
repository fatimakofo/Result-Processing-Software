
  // --- Create Notifications ---
  function logNotification(user, type, message, role) {
    firebase.firestore().collection("notifications").add({
      message: message,
      type: type,
      userId: user.uid,
      role: role,
      read: false,
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });
  }

  // Student login
  function logStudentLogin(user) {
    logNotification(user, "student_login", `${user.email} logged in`, "student");
  }

  // Teacher login
  function logTeacherLogin(user) {
    logNotification(user, "teacher_login", `${user.email} logged in`, "teacher");
  }

  // Teacher adds result
  function logResultAdded(teacher, studentName, subject) {
    logNotification(
      teacher,
      "result_added",
      `${teacher.email} added result for ${studentName} (${subject})`,
      "teacher"
    );
  }

  // Detect login and log notification
  firebase.auth().onAuthStateChanged(user => {
    if (user) {
      firebase.firestore().collection("users").doc(user.uid).get().then(doc => {
        if (doc.exists) {
          const role = doc.data().role;
          if (role === "student") {
            logStudentLogin(user);
          } else if (role === "teacher") {
            logTeacherLogin(user);
          }
        }
      });
    }
  });

