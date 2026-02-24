# **App Name**: HarmonyFlow Academy

## Core Features:

- Multi-Method Student Registration & Login: Allow students to register and sign in securely using Email & Password, Google, Facebook, and Phone Number (OTP) via Firebase Authentication.
- Student Profile & Dance Preferences: A dedicated form for students to enter and update their Full Name, Age, Gender, Mobile Number, Email ID, preferred Dance Style, Batch Preference, and Experience Level, stored in Firestore.
- Personalized Student Dashboard: Display the student's registered details, current batch information, and allow for personal profile updates.
- Personalized Dance Class Recommender: An AI tool that suggests relevant dance styles or personalized practice routines based on the student's registered preferences (dance style, experience level, batch preference).
- Admin Student Management: Admin dashboard to view, search, and filter all registered students by dance style, batch, and experience level, with secure access control via Firebase Security Rules.
- Admin Batch & Notification Management: Admin can create, update, or remove batch timings for different dance styles and experience levels, with a mechanism to notify affected students.
- Secure Data Access & Role-Based Permissions: Implement Firebase Security Rules to ensure only authenticated users can access their own data, and only designated admins have comprehensive access to all student and academy data in Firestore.

## Style Guidelines:

- Primary color: A vibrant yet elegant violet (#B840FF) to convey creativity and sophistication. It stands out clearly on the light background, representing the dynamic energy of dance.
- Background color: A very light, desaturated lavender (#F6EDFF) provides a clean, airy, and sophisticated canvas that complements the primary color while maintaining a sense of tranquility and focus.
- Accent color: A deep, intense indigo (#260AC2) used for important call-to-actions and key interactive elements. Its strong contrast provides emphasis and a modern touch, enhancing usability and visual interest.
- Headlines font: 'Belleza' (humanist sans-serif) for its elegant and artistic personality, suitable for titles and expressive text. Body text font: 'Alegreya' (humanist serif) for excellent readability and a contemporary intellectual feel, complementing Belleza for longer content.
- Utilize clean, modern line-art icons that subtly hint at dance movements, registration forms, or user profiles. Icons should be easily discernible and scalable across different device sizes.
- Adopt a mobile-first responsive layout with generous white space to ensure clarity and ease of navigation. Employ a card-based design for student and batch listings to present information in an organized, digestible manner.
- Implement subtle, fluid animations for page transitions and form submissions to provide a polished user experience. Small hover effects on interactive elements should guide the user without distraction.