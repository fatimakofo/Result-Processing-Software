

    let currentSubject = "";

    firebase.auth().onAuthStateChanged(user => {
      if (!user) return (window.location.href = "../index.html");

      const uid = user.uid;

      firebase.firestore().collection("users").doc(uid).get().then(doc => {
        if (!doc.exists || doc.data().role !== "teacher") {
          alert("Access denied. Teachers only.");
          window.location.href = "../index.html";
        } else {
          const teacherName = doc.data().name;
          currentSubject = doc.data().subject;

             // ✅ Save teacher info in localStorage
      localStorage.setItem("teacherName", teacherName);
      localStorage.setItem("teacherSubject", currentSubject);


          document.getElementById("teacher-name").textContent = `Welcome, ${teacherName}`;
          document.getElementById("subject").textContent = `Subject: ${currentSubject}`;
          loadTeacherResults(currentSubject);
          console.log(teacherName);
        }
      });
    });

    function getGrade(score) {
      if (score >= 70) return "A";
      if (score >= 60) return "B";
      if (score >= 50) return "C";
      if (score >= 45) return "D";
      if (score >= 40) return "E";
      return "F";
    }

    function loadTeacherResults(subject) {
      const selectedTerm = document.getElementById("filter-term").value;
      const tbody = document.querySelector("#results-table tbody");
      tbody.innerHTML = "";

      let query = firebase.firestore().collection("results").where("subject", "==", subject);
      if (selectedTerm) {
        query = query.where("term", "==", selectedTerm);
      }

      query.get().then(snapshot => {
        snapshot.forEach(doc => {
          const data = doc.data();
          const row = `
            <tr>
              <td>${data.name}</td>
              <td>${data.subject}</td>
              <td>${data.term || ''}</td>
              <td><input type="number" value="${data.ca || 0}" onchange="updateField('${doc.id}', 'ca', this.value)" /></td>
              <td><input type="number" value="${data.exam || 0}" onchange="updateField('${doc.id}', 'exam', this.value)" /></td>
              <td>${data.finalScore || ''}</td>
              <td>${data.grade || ''}</td>
            </tr>`;
          tbody.innerHTML += row;
        });
      });
    }

    function updateField(docId, field, value) {
      const num = parseInt(value);
      if (isNaN(num)) return;

      firebase.firestore().collection("results").doc(docId).get().then(doc => {
        const data = doc.data();
        const ca = field === 'ca' ? num : data.ca || 0;
        const exam = field === 'exam' ? num : data.exam || 0;
        const finalScore = ca + exam;
        const grade = getGrade(finalScore);

        firebase.firestore().collection("results").doc(docId).update({
          [field]: num,
          finalScore,
          grade
        }).then(() => loadTeacherResults(data.subject));
      });
    }

    function addResult() {
      const name = document.getElementById("add-name").value;
      // const ename = document.getElementById("add-ename").value;
      const ca = parseInt(document.getElementById("add-ca").value);
      const exam = parseInt(document.getElementById("add-exam").value);
      const term = document.getElementById("add-term").value;
      const subject = currentSubject;

// ✅ Get teacher info from localStorage
  const teacherName = localStorage.getItem("teacherName");
  const subjectr = localStorage.getItem("teacherSubject");

      const finalScore = ca + exam;
      const grade = getGrade(finalScore);

      if (!name || !term || isNaN(ca) || isNaN(exam)) {
        alert("Please fill in all fields correctly.");
        return;
      }

      firebase.firestore().collection("results").add({
        name,
        subject,
        term,
        ca,
        exam,
        finalScore,
        grade,
        teacherName
      }).then(() => {
        // alert("Result added.");
        const newNotification = ` ${teacherName} entered result for ${name} in ${subject}.`;
         let notifications = JSON.parse(localStorage.getItem("notifications")) || [];
    notifications.unshift(newNotification); // add latest on top
    localStorage.setItem("notifications", JSON.stringify(notifications));


         alert(`Teacher ${teacherName} entered result for ${name}`);
        loadTeacherResults(subject);
        document.getElementById("add-result-form").reset();
      });
  //     firebase.auth().onAuthStateChanged(async (user) => {
  //   if (user) {
  //     try {
  //       // Add the result to Firestore
  //       // await firebase.firestore().collection("results").add({
  //       //   teacherId: user.uid,
  //       //   createdAt: firebase.firestore.FieldValue.serverTimestamp()
  //       // });

  //       // Add a notification for the admin
  //       await firebase.firestore().collection("notifications").add({
  //         message: `${user.email} added a result `,
  //         type: "result_added",
  //         userId: user.uid,
  //         role: "teacher",
  //         read: false,
  //         createdAt: firebase.firestore.FieldValue.serverTimestamp()
  //       });

  //       console.log("Result and notification added successfully!");
  //     } catch (error) {
  //       console.error("Error adding result:", error);
  //     }
  //   } else {
  //     console.error("No teacher is logged in.");
  //   }
  // });
      

      
    }


 

    function logout() {
      firebase.auth().signOut().then(() => window.location.href = "../index.html");
   localStorage.clear(); // ✅ clear storage on logout
    }
