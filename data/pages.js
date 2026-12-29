/* The full school menu and the text behind every item. Both designs read this file.
   Each entry: [address, menu name, text, optional list]. Lists of pairs become a table. */
var MENU = [
  ['Our school', [
    ['welcome', 'Principal’s welcome', 'Children learn best when they feel safe, when they are expected to work hard, and when home and school talk to each other. Come and visit on an ordinary school day. That is when you will see us properly.\n\nDr S. Nkosi, Principal'],
    ['vision', 'Vision and values', 'We want every child to leave Grade 7 able to read well, think clearly and look after other people.', ['Respect: we greet, we listen, we say sorry', 'Honesty: we tell the truth, even when it is awkward', 'Courage: we put up our hands and try', 'Care: we look after our school and each other']],
    ['history', 'Our history', 'Supa School is a made-up school for this demonstration. A real school’s founding story, old photographs and past principals would go here.'],
    ['staff', 'Our staff', 'The people your child will meet every day.', 'staff'],
    ['governing-body', 'Governing body', 'Parents, teachers and staff are elected to the School Governing Body. It looks after the budget, the policies and the buildings, and it meets once a term.'],
    ['facilities', 'Facilities', 'Everything is on one campus, inside one gate.', ['Two-storey classroom block with ramps', 'Science room and media centre', 'School hall with a wooden stage', 'Sports field, netball courts and a 25-metre pool', 'Grade R garden with its own gate']],
    ['tour', 'Visit the school', 'Tours run on Wednesday mornings during term. You will walk through the classrooms, the hall and the field, and have time for questions.', null, 'visit'],
    ['vacancies', 'Vacancies', 'There are no open posts at the moment. New posts are listed here with a closing date.']
  ]],
  ['Academics', [
    ['grade-r', 'Grade R', 'Play is the work. Children paint, build, sing, count and listen to stories, and they learn to share a table.'],
    ['junior', 'Junior Primary: Grades 1 to 3', 'Reading, writing and number sense come first. Each class has one teacher for most of the day, so nobody gets lost.'],
    ['senior', 'Senior Primary: Grades 4 to 7', 'Learners move to subject teachers, start projects and tests, and learn how to plan their own work before high school.'],
    ['subjects', 'Subjects', 'We follow the national curriculum. isiZulu is taught in every grade.', 'subjects'],
    ['support', 'Learning support', 'If your child is struggling, the class teacher phones you first. Together we agree on extra lessons, reading support or an outside assessment.'],
    ['media-centre', 'Media centre', 'The library is open at both breaks and until 15:00. Learners may take out two books at a time.'],
    ['homework', 'Homework', 'Short and regular: about 20 minutes in Junior Primary and 45 minutes in Senior Primary. No homework on Fridays.'],
    ['reports', 'Reports and results', 'Reports come out at the end of each term. Marks and attendance are in the parent portal.', null, 'portal']
  ]],
  ['Sport', [
    ['athletics', 'Athletics', 'Track and field in Term 1. Everyone runs on sports day, fast or not.'],
    ['soccer', 'Soccer', 'Mixed teams up to Grade 4, then boys’ and girls’ teams. Practice is on Tuesday and Thursday.'],
    ['netball', 'Netball', 'From Grade 3. Practice is on Monday and Wednesday.'],
    ['swimming', 'Swimming', 'Water safety is taught in every grade. The gala is on 17 February.'],
    ['cricket', 'Cricket', 'Mini cricket from Grade 1, and hard ball from Grade 5.'],
    ['fixtures', 'Fixtures and results', 'Example fixtures for Term 1.', [['Soccer, Under 11', 'Saturday 6 February, home'], ['Swimming gala', 'Wednesday 17 February, home'], ['Netball, Under 12', 'Saturday 20 February, away'], ['Athletics, all grades', 'Friday 26 February, home']]]
  ]],
  ['Arts and culture', [
    ['music', 'Choir and marimba', 'The choir sings on Mondays. The marimba band practises at eleven with the hall doors open.'],
    ['drama', 'Drama', 'One big play a year, with home-made costumes and a part for everyone who wants one.'],
    ['art', 'Art', 'Paint, clay, wire and whatever is in the recycling box. Work goes up on the corridor walls.'],
    ['clubs', 'Clubs', 'Clubs meet after school.', ['Chess', 'Coding', 'Garden club', 'Debating', 'Traditional dance']]
  ]],
  ['School life', [
    ['school-day', 'The school day', 'Gates open at 07:00. Lessons run from 07:30 to 14:00.', [['07:00', 'Gates open'], ['07:30', 'Lessons start'], ['10:00', 'First break'], ['12:00', 'Second break'], ['14:00', 'Lessons end'], ['17:00', 'Aftercare closes']]],
    ['aftercare', 'Aftercare', 'Aftercare runs until 17:00 with a cooked snack, homework time and play.'],
    ['leadership', 'Leadership', 'Every Grade 7 learner takes a turn to lead: at the gate, in the library or with the Grade Rs.'],
    ['wellness', 'Health and wellness', 'We have a sick room and a counsellor on Tuesdays. Tell the office about allergies and medicine.'],
    ['outreach', 'Outreach', 'Each class chooses one project a year, from beach clean-ups to collecting books.']
  ]],
  ['Admissions', [
    ['apply', 'How to apply', 'Applications for 2028 are open for Grade R to Grade 7. An enquiry does not guarantee a place.', ['Send the enquiry form', 'Visit the school', 'Hand in your documents', 'Hear from the principal'], 'enquire'],
    ['documents', 'Documents you need', 'Bring copies, and the originals so that we can check them.', 'documents', 'enquire'],
    ['fees', 'School fees', 'These are example figures for the demonstration. Ask the office about paying monthly or applying for an exemption.', [['Grade R', 'R2 100 a month'], ['Grades 1 to 3', 'R2 450 a month'], ['Grades 4 to 7', 'R2 650 a month'], ['Aftercare', 'R950 a month']]],
    ['bursaries', 'Bursaries and exemptions', 'No child should miss out because of money. Speak to the office in private, and we will help you with the forms.'],
    ['open-days', 'Open days', 'The next open day is Saturday 27 February 2027, from 09:00 to 12:00.', null, 'visit'],
    ['transport', 'Transport', 'Private school transport stops at the side gate. The office keeps a list of drivers used by other parents.']
  ]],
  ['Parents', [
    ['term-dates', 'Term dates and events', 'If it isn’t here, it isn’t confirmed.', 'dates'],
    ['notices', 'Notices and newsletters', 'The latest from the school office.', 'notices'],
    ['uniform', 'Uniform', 'Blazer, white shirt, striped tie and black shoes. Tracksuits are worn on sports days, and hats outside in Terms 1 and 4.', null, 'store'],
    ['absence', 'Report an absence', 'Tell us before 08:00 if your child will be away. Bring a doctor’s note after three days in a row.', null, 'absence'],
    ['policies', 'Policies', 'The short versions. Ask the office for the full documents.', 'policies'],
    ['parents-association', 'Parents’ association', 'Parents who bake, build, fetch and fundraise. New hands are always welcome.'],
    ['payments', 'Payments', 'Pay for uniform and events in the store. School fees are in the parent portal.', null, 'store']
  ]],
  ['Community', [
    ['alumni', 'Past learners', 'Were you here? Tell us what you are doing now, and come back for Cultural Day.'],
    ['giving', 'Support the school', 'Gifts go to the library fund first. You can add one in the store.', null, 'store'],
    ['gallery', 'Gallery', 'Everyday school, in pictures.', 'gallery']
  ]]
];
