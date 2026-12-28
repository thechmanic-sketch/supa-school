/* The school-approved information. The website, the store and the Flafecon
   assistant all read this one file, so they can never disagree. */
var SCHOOL = {
  name: 'Supa School',
  about: 'Supa School is an English-medium primary school in Durban for Grade R to Grade 7. isiZulu is taught in every grade.',
  principal: 'Dr S. Nkosi',
  phone: '031 000 0000',
  email: 'office@supaschool.example',
  address: '1 Example Road, Durban, KwaZulu-Natal',
  officeHours: 'Monday to Friday, 07:00 to 15:00',
  schoolDay: 'Gates open at 07:00. Lessons run from 07:30 to 14:00. Aftercare is open until 17:00.',
  admissions: {
    intake: 2028,
    text: 'Applications for 2028 are open for Grade R to Grade 7. Fill in the enquiry form on the Admissions page and the office will phone you to arrange a visit. An enquiry does not guarantee a place. The school, not the assistant, decides on every application.',
    documents: ["Your child's birth certificate", "A parent or guardian's ID", 'Proof of address', 'The latest school report, if there is one']
  },
  dates: [
    { date: '2027-01-16', title: 'Grade 1 welcome morning', text: "Meet your child's teacher and see the classroom, 09:00 to 11:00." },
    { date: '2027-02-05', title: 'Civvies Day', text: 'Wear your own clothes. R10 goes to the library fund.' },
    { date: '2027-02-17', title: 'Swimming gala', text: 'Grades 4 to 7. Families are welcome from 13:00.' },
    { date: '2027-03-05', title: 'Parent-teacher evening', text: 'From 16:00 to 19:00 in the hall.' },
    { date: '2027-03-19', title: 'Cultural Day', text: 'Traditional dress, food stalls and performances in the hall.' }
  ],
  policies: [
    { title: 'Uniform', text: 'Blazer, white shirt, striped tie and black shoes. Tracksuits are worn on sports days. Hats are worn outside in Terms 1 and 4. Uniform is sold in the online store.' },
    { title: 'Absence', text: 'Phone the office before 08:00 if your child will be away. Bring a doctor\u2019s note after three days in a row.' },
    { title: 'Code of conduct', text: 'We expect respect, honesty and punctuality. Teachers speak to parents early when something is going wrong.' },
    { title: 'Phones', text: 'Learners hand in cellphones at the office in the morning and collect them after school.' },
    { title: 'Privacy', text: 'We collect only the information we need to teach and care for your child. Ask the office to see or correct it.' }
  ],
  subjects: 'Mathematics, English, isiZulu, Natural Sciences, Social Sciences, Technology, Creative Arts and Life Skills',
  activities: 'Athletics, soccer, netball, swimming, choir and marimba band',
  staff: [
    { name: 'Dr S. Nkosi', role: 'Principal' },
    { name: 'N. Khumalo', role: 'School administrator' },
    { name: 'Mr T. Zulu', role: 'Mathematics and science, Grade 7' },
    { name: 'Mrs R. Sithole', role: 'English and life skills, Grade 7' },
    { name: 'Mrs P. Ndlovu', role: 'Natural sciences, Grade 6' },
    { name: 'Ms F. Zungu', role: 'Mathematics, Grade 6' },
    { name: 'Mr S. Mthethwa', role: 'Social sciences, Grade 5' },
    { name: 'Ms B. Gumede', role: 'English and isiZulu, Grade 5' }
  ],
  products: [
    { id: 'blazer', group: 'Uniform', name: 'School blazer', price: 620, image: 'images/blazer.jpg', sizes: ['Age 5-6', 'Age 7-8', 'Age 9-10', 'Age 11-12', 'Age 13-14'] },
    { id: 'tracksuit', group: 'Uniform', name: 'Tracksuit', price: 480, image: 'images/tracksuit.jpg', sizes: ['Age 5-6', 'Age 7-8', 'Age 9-10', 'Age 11-12', 'Age 13-14'] },
    { id: 'hat', group: 'Uniform', name: 'Sun hat', price: 95, image: 'images/hat.jpg', sizes: ['Small', 'Medium', 'Large'] },
    { id: 'stationery', group: 'Stationery', name: 'Stationery pack', price: 260, image: 'images/stationery.jpg', sizes: ['Grade R-3', 'Grade 4-7'] },
    { id: 'civvies', group: 'Events', name: 'Civvies Day', price: 10, when: '5 February' },
    { id: 'cultural', group: 'Events', name: 'Cultural Day food ticket', price: 30, when: '19 March' },
    { id: 'camp', group: 'Events', name: 'Grade 7 camp deposit', price: 350, when: 'Due 26 February' },
    { id: 'library', group: 'Events', name: 'Library fund gift', price: 50, when: 'Any time' }
  ]
};
if (typeof module !== 'undefined') module.exports = SCHOOL;
