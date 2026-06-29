const client = supabase.createClient('https://xpxyyrqiywnakfucnxkk.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhweHl5cnFpeXduYWtmdWNueGtrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAzMDc4NTEsImV4cCI6MjA5NTg4Mzg1MX0.O8cSG1Lm65VSu8dphqmCQ0ULwh3H5wLCz2Bv65Tgps4')
console.log(client);

const registrationForm = document.getElementById('registrationForm');
const fullNameInput = document.getElementById('fname');
const fatherNameInput = document.getElementById('faname');
const emailInput = document.getElementById('email');
const phoneInput = document.getElementById('pphone');
const imageInput = document.getElementById('studentImage');
const campusSelect = document.getElementById('campus');
const courseSelect = document.getElementById('course');
const submitBtn = document.querySelector('.submit-btn');
if (registrationForm) {
    registrationForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        const imageFile = imageInput.files[0];
        if (!imageFile) {
            alert("Please select an image file first!");
            return;
        }
        const uniquefilename = Date.now() + "_" + imageFile.name;

        const { data: storageData, error: storageError } = await client
            .storage
            .from('Student-Images') 
            .upload(uniquefilename, imageFile);

        if (storageError) {
            console.error("Storage Error:", storageError);
            alert("Image upload fail ho gayi!");
            return;
        }

        // 3. Uploaded image ka Public URL hasil karein
        const { data: publicUrlData } = client
            .storage
            .from('Student-Images')
            .getPublicUrl(uniquefilename);

        const permanentImageUrl = publicUrlData.publicUrl;
        console.log("Permanent Image URL:", permanentImageUrl);

        const { data, error } = await client
            .from('Student Portal')
            .insert([
                {
                    name: fullNameInput.value,
                    fname: fatherNameInput.value,
                    phonenumber: phoneInput.value,
                    campus: campusSelect.value,
                    course: courseSelect.value,
                    email: emailInput.value,
                    img_url: permanentImageUrl,
                }
            ])
            .select()
        if (error) {
            console.log(error);

        }
        if (data) {
            console.log(data);

        }
    });
}

let viewCoursesBtn = document.getElementById('viewCoursesBtn');
if (viewCoursesBtn) {
    viewCoursesBtn.addEventListener('click', () => {
        window.location.href = "course.html"
    })
}
let downloadIdBtn = document.getElementById('downloadIdBtn');
if (downloadIdBtn) {
    downloadIdBtn.addEventListener('click', () => {
        window.location.href = "id-card-portal.html"

    })
}

let generateCardBtn = document.getElementById('generateCardBtn');
if (generateCardBtn) {
    generateCardBtn.addEventListener('click', async () => {
        let searchPhoneInput = document.getElementById('searchPhone');
        const inputPhone = searchPhoneInput ? searchPhoneInput.value.trim() : "";

        if (!inputPhone) {
            alert("Please enter a phone number!");
            return;
        }

        const { data: project, error } = await client
            .from('Student Portal')
            .select('*')
            .eq('phonenumber', inputPhone)
            .single();

        if (error || !project) {
            console.log(error);
            alert("Student not found!");
            return;
        }

        console.log("Student Found: ", project);

        localStorage.setItem('currentStudent', JSON.stringify(project));

        window.location.href = 'showidcard.html';
    });
}

document.addEventListener('DOMContentLoaded', async() => {

    const cardWrapper = document.getElementById('idCardWrapper');
    if (!cardWrapper) {
        return; 
    }
    
        // const { data: { session }, error } = await client.auth.getSession();

        // if (error || !session) {

        //     alert("Access Denied! Pehle apna account create ya login karein.");
        //     window.location.href = 'index.html';
        //     return;
        // }
    
    const actionArea = document.getElementById('actionArea')
    const studentDataStr = localStorage.getItem('currentStudent');

    if (!studentDataStr) {
        alert("No student data found! Please go back and search again.");
        return;
    }

    const student = JSON.parse(studentDataStr);


    const lblName = document.getElementById('lbl_name');
    const lblFname = document.getElementById('lbl_fname');
    const lblCourse = document.getElementById('lbl_course');
    const lblCampus = document.getElementById('lbl_campus');
    const studentImg = document.getElementById('studentCardImg');


    if (student) {
        lblName.innerText = student.name || '---';
        lblFname.innerText = student.fname || '---';
        lblCourse.innerText = student.course || '---';
        lblCampus.innerText = student.campus || '---';


        if (student.img_url) {
            studentImg.src = student.img_url;
        } else {
            studentImg.src = "https://via.placeholder.com/150";
        }

        cardWrapper.style.display = 'flex';
        if (actionArea) actionArea.style.display = 'block';
    }

    const downloadBtn = document.getElementById('btnDownloadCard');
    if (downloadBtn) {
        downloadBtn.addEventListener('click', () => {
            downloadBtn.innerText = "Generating File...";
            downloadBtn.disabled = true;

            // idCardWrapper ko Canvas ke cardwrapper me tabdel karde
            html2canvas(cardWrapper, {
                useCORS: true, // Supabase cloud images download karne ke liye zaroori hai
                scale: 2,      // Image ko HD quality me save karne ke liye resolution double karein
                backgroundColor: null // Card ka transparent sharp corner barkarar rakhega
            }).then(canvas => {
                // Canvas ko Base64 Image URL format me badlein
                const imageURI = canvas.toDataURL('image/png');

                // Ek temporary virtual link create karein jo download trigger karegi
                const link = document.createElement('a');
                link.download = `${student.name || 'Student'}_ID_Card.png`; // File ka naam kis tarah save hoga
                link.href = imageURI;

                // Virtual click execute karein taaki user ko photo download ho jaye
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);

                // Button reset karein
                downloadBtn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg> Download ID Card`;
                downloadBtn.disabled = false;
            }).catch(err => {
                console.error("Download Error: ", err);
                alert("Something went wrong while downloading!");
                downloadBtn.disabled = false;
            });
        });
    }
});

