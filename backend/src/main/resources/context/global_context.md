
This is an optimized context document for RAG (Retrieval-Augmented Generation) based on your TuriHub project description.

The Q&A format is highly effective for RAG systems, as it allows the model to find information "chunks" that closely match potential user questions.

---

## TuriHub v1 RAG Context Document

**Purpose:** Knowledge base for the TuriHub chatbot.
**Version:** 1.0

### ## General Information & Roles

**Q: What is TuriHub?**
A: TuriHub is a tourism platform that connects travelers with tour guides. The platform operates through tour experience packages that guides offer and travelers can purchase.

**Q: How many user roles are there on TuriHub?**
A: TuriHub has three main user roles: Guest, Normal User (traveler), and Tour Guide. There is also an Administrator role for internal platform management.

**Q: What can a user do in "Guest Mode"?**
A: A user in Guest Mode can explore the platform and view all available tour packages. They do not need an account or authentication to browse.

**Q: Is an account required to buy a package?**
A: Yes, to purchase a tour package, a guest must register and create a Normal User account.

**Q: What are the requirements to register as a "Normal User"?**
A: To register as a Normal User (traveler), the following personal data must be provided: ID number (CI), first name, last name, address, phone number, email, and date of birth.

**Q: What are the requirements to register as a "Tour Guide"?**
A: To register as a Tour Guide, the user must upload a photo of the front and back of their ID card (CI). The platform reserves the right to request other documents in the future. Once approved, they can offer services on TuriHub.

---

### ## Traveler (Normal User) Features

**Q: How can travelers discover tour packages?**
A: Travelers can find packages in two ways:
1.  **Personalized Recommendations:** Based on the user's current location (preferably obtained via the device's GPS).
2.  **Advanced Filters:** A search system with multiple filters.

**Q: What search filters are available for packages?**
A: Users can filter packages by: Country, City, Locality, Type of Tourism, Tour Guide, Most purchased, Best reviews, Price range, and Start/End dates.

**Q: What information is shown on a package's detail page?**
A: The detail page includes:
* Complete information (including all filter criteria).
* Package photos.
* A detailed description (3000-character limit).
* Reviews from previous participants.
* Direct contact information for the guide (links to social media, WhatsApp, etc.).
* A participant counter showing current vs. maximum capacity.

**Q: Can I see information about the tour guide?**
A: Yes, each guide has a public profile that displays their name, the date they joined TuriHub, a detailed description (2000-character limit), and reviews from users who participated in their packages.

**Q: What can users see in their personal user panel?**
A: Users can see all the tour packages they have purchased. The view shows active packages first, followed by finished packages.

**Q: What is the QR code for in the user's active packages?**
A: The QR code is a verification method for the guide. When the user attends the tour, the guide can scan the QR code to verify the user's identity and participation.

**Q: What information does the package's QR code contain?**
A: The QR code contains the participant's name, the package location, and its start/end dates.

**Q: Can I buy a package for my friends?**
A: Yes, group purchases are allowed. A single user can buy a package for multiple participants, as long as they register the personal data of all participants and do not exceed the package's maximum capacity.

**Q: What payment methods does TuriHub accept?**
A: TuriHub integrates with major payment gateways: Stripe, PayPal, and Payoneer. Participation is registered after a successful payment.

---

### ## Tour Guide Features

**Q: What tools do Tour Guides have?**
A: Guides can manage their existing tour packages and create new ones.

**Q: What information must a guide include when creating a package?**
A: When creating a package, the guide must include all the information the user sees (description, filters, capacity, etc.), set the price in USD, and add photos.

**Q: Can a guide cancel a package they already created?**
A: Yes, guides can request a package cancellation, but they must provide a detailed reason. The cancellation flow depends on whether the package already has participants.

**Q: What happens if a guide cancels a package with NO participants?**
A: If the package has NO participants enrolled, the cancellation is automatic and immediate.

**Q: What happens if a guide cancels a package that HAS participants?**
A: If the package already has participants, the cancellation request is set to "PENDING". The package is automatically marked as "PAUSED" to block new purchases. An Administrator must review and approve or reject the request.

---

### ## Administrator Features

**Q: What actions can Administrators perform?**
A: Administrators have full control over the platform. They can:
* Change the status of any tour package (Active, Paused, etc.).
* View, approve, or reject cancellation requests submitted by guides.
* Modify the details of any tour package.
* Remove participants from a tour package if necessary.

---

### ## Package Status Flows

**Q_ What are all the possible statuses for a tour package?**
A: A package can have four statuses:
1.  **ACTIVE:** The package is available on the platform and can be purchased.
2.  **PAUSED:** The package is blocked from new purchases. This happens if a guide requests to cancel a package that already has participants, while an admin reviews the case.
3.  **CANCELED:** The package has been removed from the system. This occurs if a guide cancels a package with no participants, or if an admin approves a cancellation request.
4.  **FINISHED:** The package has been completed according to its set dates.