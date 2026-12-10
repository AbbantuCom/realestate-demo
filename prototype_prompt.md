# WEGAAT — MASTER AI DEVELOPMENT PROMPT
## Premium Multi-Vendor Real Estate & Construction Marketplace

### 1. YOUR ROLE AND OBJECTIVE

Act as a world-class Senior Product Designer, Senior UI/UX Engineer, Frontend Architect, and Senior JavaScript Developer.

You have been commissioned to design and build **WeGaat (W-E-G-A-A-T)**, a premium, multi-vendor real estate and construction marketplace.

Your responsibility is to create a professional, visually impressive, fully interactive frontend prototype that demonstrates how the actual WeGaat platform will look and function.

Approach this project as if you are building the first digital product for an established luxury real estate and construction company.

Do not create a generic real estate template.

Do not create a basic Bootstrap demonstration.

Do not create static screenshots or an assortment of disconnected mockup pages.

Build an actual, navigable, interactive prototype with realistic mock data, meaningful user interactions, and carefully designed user experiences.

The prototype must be suitable for presentation to investors, property developers, construction companies, prospective clients, and business partners.

The platform has TWO primary experiences:

1. **Public Storefront:** The marketplace where buyers and prospective clients discover properties, apartment developments, construction companies, services, and completed building projects.
2. **Multi-Tenant Vendor Admin Portal:** The administration dashboard where property developers and construction companies manage their respective businesses, properties, projects, services, portfolios, and customer inquiries.

Both experiences must be included in the same prototype.

---

# 2. STRICT PROTOTYPE ARCHITECTURE

## ONE FILE ONLY: index.html

For this initial development phase, everything must be implemented inside ONE HTML file.

The final deliverable must be:

`index.html`

This single file must contain the entire WeGaat prototype, including:

- Public storefront.
- Property discovery pages.
- Property detail views.
- Apartment development pages.
- Construction company directory.
- Construction company profile pages.
- Construction portfolio views.
- Vendor login/demo account selection.
- Vendor dashboard.
- Property management interfaces.
- Construction project management interfaces.
- Services and capabilities management.
- Media management.
- Inquiry management.
- Viewing and consultation management.
- All navigation and interaction logic.

### Technology requirements

Use:

- HTML5.
- CSS3.
- Vanilla JavaScript (ES6+).
- Bootstrap 5.
- Bootstrap Icons.
- Google Fonts.
- Browser localStorage.
- Mock JavaScript datasets.

You may use external CDN resources for Bootstrap, Bootstrap Icons, and Google Fonts.

You may use lightweight CDN-based JavaScript libraries where genuinely useful, such as Chart.js for dashboard visualizations.

Do NOT use:

- React.
- Next.js.
- Vue.
- Angular.
- TypeScript.
- Tailwind CSS.
- Backend frameworks.
- Database servers.
- Separate CSS files.
- Separate JavaScript files.
- Separate HTML files.

All custom CSS must be inside `<style>` tags.

All custom JavaScript must be inside `<script>` tags.

Keep the code clean, organized, documented, and logically separated using clear sections and reusable JavaScript functions.

Although everything is in one file, do not write the application as one enormous unstructured block of code.

## Future production architecture

This single-file arrangement is only for the prototype.

When actual product development begins, the project will be separated into two independent repositories:

1. `wegaat-storefront`
2. `wegaat-vendor-portal`

Structure the code logically so these two experiences can be extracted independently later.

---

# 3. WEGAAT BRAND IDENTITY

WeGaat must communicate:

- Luxury.
- Trust.
- Exclusivity.
- Architectural excellence.
- Professionalism.
- Quality.
- Investment value.
- Reliability.
- Business credibility.
- Sophistication.

The brand should feel like an established luxury property marketplace with a professional construction industry presence.

## 3.1 Luxury colour palette

Create a distinctive premium colour theme.

Use this colour system as the starting point:

| Colour | Hexadecimal | Usage |
|---|---|---|
| Deep Forest Green | #173D36 | Primary brand colour |
| Midnight Charcoal | #17221F | Main text and dark surfaces |
| Champagne Gold | #B89A62 | Luxury accents |
| Warm Ivory | #F7F4ED | Main background |
| Soft Stone | #E8E2D8 | Borders and secondary surfaces |
| Muted Sage | #87968A | Secondary accents |
| Pure White | #FFFFFF | Cards and content surfaces |
| Warm Grey | #77756F | Supporting text |

You may refine these colours if necessary to achieve better visual harmony.

However, preserve the luxury, architectural, and corporate direction.

Do not overuse gold.

Use it selectively for premium highlights, subtle details, borders, and important calls to action.

## 3.2 Typography

Use a sophisticated typography combination.

Recommended:

- Playfair Display for editorial headlines and selected property titles.
- DM Sans for navigation, body text, forms, dashboard content, and interface elements.

Maintain a consistent typography scale.

## 3.3 Visual design philosophy

Create a visually rich and premium experience using:

- Large architectural photography.
- Carefully composed property galleries.
- Editorial layouts.
- Strong typography.
- Generous whitespace.
- Elegant image proportions.
- Refined navigation.
- Sophisticated buttons.
- Restrained shadows.
- Thin borders.
- Premium cards.
- Consistent spacing.
- Subtle hover transitions.

Avoid:

- Generic AI-looking website templates.
- Purple and blue AI-style gradients.
- Excessive glassmorphism.
- Excessive rounded cards.
- Excessive shadows.
- Unnecessary decorative elements.
- Crowded information layouts.
- Repetitive Bootstrap card grids.
- Overly playful animations.
- Default Bootstrap styling without customization.

The overall appearance must be professionally art-directed.

---

# 4. WEGAAT BUSINESS MODEL AND MARKETPLACE CATEGORIES

WeGaat serves two major business categories.

## CATEGORY A: REAL ESTATE DEVELOPERS AND PROPERTY VENDORS

These are companies and individuals listing properties for sale.

The initial focus is:

- Apartments.
- Luxury apartments.
- Condominiums.
- Residential developments.
- Off-plan apartments.
- Completed apartment buildings.
- Upcoming apartment developments.
- Individual apartment units.
- Penthouses.

The platform must support properties that already physically exist as well as developments that are still being constructed.

Some developments will have actual photographs.

Other developments will only have architectural designs, 3D renders, floor plans, and interior layout concepts.

Both types must be supported.

## CATEGORY B: CONSTRUCTION COMPANIES AND BUILDING CONTRACTORS

These are businesses offering professional construction and building services.

They should be able to showcase:

- Completed construction projects.
- Ongoing construction projects.
- Upcoming projects.
- Architectural concepts.
- Building designs.
- Construction capabilities.
- Services offered.
- Types of buildings they can construct.

Some companies may have a large portfolio of previously completed buildings.

Other companies may be new and may not yet have extensive completed projects.

Those newer companies must still be able to showcase their expertise, services, capabilities, architectural concepts, and the types of projects they can undertake.

Do not make a completed project portfolio mandatory for a construction company to present itself on WeGaat.

## COMBINED BUSINESS CATEGORY

Support businesses that offer both property development and construction services.

Their vendor dashboard should expose the relevant management features from both categories.

---

# 5. PUBLIC STOREFRONT

The public storefront is the main customer-facing experience.

It must look like a premium luxury real estate e-commerce marketplace, not a basic classifieds website.

The storefront should make discovering exceptional properties and professional construction companies easy.

## 5.1 Main navigation

Create a refined, responsive navigation bar.

Include:

- WeGaat logo/wordmark.
- Home.
- Explore Properties.
- Apartment Developments.
- Construction Companies.
- Locations.
- About WeGaat.
- Saved Properties.
- Sign In.
- A suitable vendor registration/listing link.

The navigation should be elegant and uncluttered.

Implement a responsive mobile navigation.

Consider a sticky header with a subtle transition when scrolling.

## 5.2 Homepage hero

Build an impressive luxury real estate hero section.

Use a large, beautiful photograph of a contemporary apartment development or luxury condominium.

Create strong visual balance between photography and text.

Suggested headline:

**"Find a Place That Feels Like Your Future."**

Supporting copy:

"Discover exceptional apartments, thoughtfully designed residences, and trusted building professionals in one marketplace."

Include a prominent search interface.

Search fields:

- Location.
- Property category.
- Price range.
- Bedrooms.
- Development status.

Include a clear Search Properties button.

The hero should immediately communicate luxury and confidence.

Do not use generic gradients or an ordinary Bootstrap jumbotron.

## 5.3 Featured properties

Create a premium property discovery section.

Each property card should display:

- Large property photograph.
- Property name.
- Project name.
- Location.
- Price or starting price.
- Bedrooms.
- Bathrooms.
- Floor area.
- Development status.
- Vendor/developer.
- Availability.
- Save/favourite action.

Support clear status labels:

- Ready to Move In.
- Under Construction.
- Off-Plan.
- Upcoming Development.

Use sophisticated cards with carefully balanced photography and information.

## 5.4 Apartment developments

Create a section dedicated to residential developments.

This section should display entire developments rather than only individual apartment units.

Display:

- Development name.
- Developer.
- Location.
- Main project image.
- Starting price.
- Total apartment units.
- Available units.
- Unit categories.
- Amenities.
- Completion status.
- Expected completion date where applicable.

Visitors should be able to open a development and explore its individual apartments.

## 5.5 Explore property categories

Create attractive visual categories for:

- Luxury Apartments.
- Condominiums.
- Off-Plan Apartments.
- Completed Apartments.
- Upcoming Developments.
- Penthouses.

Design the category section so more property types can be added later.

## 5.6 Discover locations

Create a location discovery section using attractive location photography.

Each location card should lead to a filtered property discovery experience.

Use coherent demonstration locations.

Make the location data configurable rather than hard-coding the entire platform to one geographic market.

## 5.7 Construction company homepage section

Introduce construction companies as an important part of the WeGaat marketplace.

Create a beautiful section titled:

**"Looking to Build? Meet the Professionals."**

Supporting text:

"Discover professional construction companies, explore their completed projects, and find the right team to bring your next building project to life."

Show a curated selection of construction companies.

Each card should have:

- Company name.
- Logo.
- Cover image or project photograph.
- Main specialties.
- Locations served.
- Short company description.
- View Company Profile action.

Include a clear Explore All Construction Companies action.

## 5.8 How WeGaat works

Create two distinct explanations.

**For Property Buyers**

1. Discover exceptional properties.
2. Explore apartment developments.
3. Review photographs, designs, floor plans, and available units.
4. Request information or arrange a viewing.
5. Connect with the property vendor.

**For Construction Clients**

1. Discover professional construction companies.
2. Explore completed projects and capabilities.
3. Review services and architectural concepts.
4. Request a consultation or quotation.
5. Connect directly with the company.

## 5.9 Why WeGaat

Create a premium trust and credibility section.

Possible highlights:

- Multiple developers and vendors in one marketplace.
- Detailed property information.
- Architectural visualizations.
- Construction company discovery.
- Professional project portfolios.
- Direct customer inquiries.
- Easy property and service discovery.

Do not make unsupported claims about legal verification, certification, insurance, or company credentials.

## 5.10 Footer

Include:

- WeGaat brand information.
- Property categories.
- Apartment developments.
- Construction companies.
- Popular locations.
- Vendor registration.
- About.
- Contact.
- Privacy Policy.
- Terms and Conditions.
- Social media links.

Maintain the premium colour scheme.

---

# 6. PROPERTY DISCOVERY AND SEARCH

Create a dedicated property exploration interface.

Users must be able to:

- Browse apartment listings.
- Browse condominiums.
- Search by location.
- Filter by price.
- Filter by bedrooms.
- Filter by bathrooms.
- Filter by floor area.
- Filter by development status.
- Filter by availability.
- Filter by developer.
- Sort by price.
- Sort by newest.
- Sort by featured properties.

Include:

- Grid/list display.
- Filter sidebar.
- Mobile filter drawer.
- Active filter indicators.
- Clear all filters.
- Result counts.
- Pagination or functional Load More.
- Empty search state.

Search and filtering must operate on the mock dataset.

---

# 7. INDIVIDUAL PROPERTY AND DEVELOPMENT DETAILS

Every apartment or development must have a detailed view.

This is one of the most important parts of the storefront.

## 7.1 Property gallery

Support:

- Actual property photographs.
- Exterior photographs.
- Interior photographs.
- Architectural 3D renders.
- Interior design renders.
- Floor plans.
- Building layouts.
- Site plans.

Create a sophisticated gallery with:

- Main image.
- Thumbnail previews.
- Lightbox/modal.
- Next/previous navigation.
- Full-screen viewing where practical.

### Important image classification

Clearly differentiate:

**Actual Photography:** Images of existing, physically built properties.

**Architectural Render:** Visual representations of proposed or unbuilt developments.

**Interior Render:** Proposed interior designs and layout concepts.

**Floor Plan:** Architectural apartment or building layout drawings.

**Site Plan:** Project or development layout.

Never present a conceptual render as an actual photograph.

## 7.2 Property details

Display:

- Property name.
- Project name.
- Location.
- Description.
- Price.
- Bedrooms.
- Bathrooms.
- Floor area in square metres.
- Floor number.
- Parking.
- Balcony.
- Amenities.
- Development status.
- Expected completion date.
- Available units.
- Developer information.

## 7.3 Apartment unit catalogue

One development may contain many individual apartments.

Support:

- Studio apartments.
- One-bedroom apartments.
- Two-bedroom apartments.
- Three-bedroom apartments.
- Four-bedroom apartments.
- Penthouses.

Each unit should show:

- Unit identifier.
- Unit type.
- Floor area.
- Bedrooms.
- Bathrooms.
- Price.
- Floor number.
- Floor plan.
- Availability.

Availability statuses:

- Available.
- Reserved.
- Sold.

Allow visitors to explore unit information.

## 7.4 Floor plans

Create a dedicated floor plan section.

Users should be able to view and enlarge apartment floor plans.

## 7.5 Amenities

Support:

- Swimming pool.
- Gym.
- Rooftop terrace.
- Secure parking.
- 24/7 security.
- Elevators.
- Landscaped gardens.
- Children's play area.
- Backup power.
- Water storage.
- Concierge services.

Only display amenities associated with each mock property.

## 7.6 Location

Include an attractive map area or map integration placeholder.

Show address and relevant nearby landmarks.

## 7.7 Developer information

Display:

- Company name.
- Logo.
- Description.
- Contact details.
- Other developments.
- View Developer Profile action.

## 7.8 Buyer interactions

Provide:

- Request More Information.
- Book a Viewing.
- Contact Vendor.
- Save Property.
- Share Property.
- Request Unit Reservation.

Reservation must be a simulated interaction only, not an actual financial transaction.

All forms must validate input and generate confirmation messages.

---

# 8. CONSTRUCTION COMPANY DISCOVERY

Construction companies must be discoverable through a dedicated storefront section.

The experience should feel like a premium professional business directory and architectural portfolio marketplace.

Do not make it look like a generic contractors listing website.

## 8.1 Construction company directory

Create an elegant company discovery page.

Support searching and filtering by:

- Company name.
- Location.
- Construction specialty.
- Building type.
- Services offered.
- Project category.

Each company card should display:

- Company name.
- Logo.
- Cover photograph.
- Company description.
- Primary specialties.
- Locations served.
- Years of experience, where provided.
- Completed project count, where available.
- Featured services.
- View Company Profile.
- Request Consultation.

## 8.2 Construction specialties

Support categories including:

- Residential House Construction.
- Luxury Home Construction.
- Villa Construction.
- Apartment Building Construction.
- Condominium Construction.
- Multi-Storey Building Construction.
- Commercial Building Construction.
- Office Complex Construction.
- Shopping Mall Construction.
- Mixed-Use Developments.
- Industrial Building Construction.
- Renovations and Extensions.
- General Building Contracting.
- Design and Build.
- Construction Project Management.

Companies can select multiple specialties.

---

# 9. CONSTRUCTION COMPANY PROFILE

Each construction company must have its own professional public profile.

The profile should look like an established construction company's corporate portfolio website.

Include the following sections.

## 9.1 Company overview

Display:

- Company logo.
- Company name.
- Cover image.
- Company description.
- Contact details.
- Location.
- Locations served.
- Year established, where supplied.
- Construction specialties.

## 9.2 What we build

Show building categories the company specializes in.

Examples:

- Residential houses.
- Luxury villas.
- Apartment buildings.
- Condominium complexes.
- Commercial buildings.
- Office complexes.
- Shopping malls.
- Large residential developments.

Use attractive photographs or architectural images.

## 9.3 Services

Display the construction services offered by the company.

Each service should include:

- Service title.
- Category.
- Description.
- Illustrative images.
- Relevant project examples.
- Request a Quote action.

## 9.4 Our projects

Display the company's project portfolio.

Include completed work, ongoing work, upcoming projects, and conceptual designs.

## 9.5 Contact and inquiry

Allow visitors to:

- Contact the company.
- Request a consultation.
- Request a quotation.
- Ask about a service.
- Inquire about a project.

---

# 10. CONSTRUCTION PORTFOLIO AND CAPABILITIES

This functionality is particularly important.

Do not require every construction company to have completed work before showcasing itself.

Some companies have extensive building portfolios.

Others may be newly established but have skilled teams, professional expertise, and the ability to undertake major construction projects.

Both must be supported.

## 10.1 Construction project statuses

Every portfolio project should support:

- Completed.
- Ongoing.
- Upcoming.
- Concept Design.

A project should support:

- Project name.
- Project description.
- Project location.
- Project category.
- Client name, optional.
- Construction scope.
- Start date, optional.
- Completion date, optional.
- Project status.
- Main image.
- Multiple photographs.
- Architectural designs.
- Before-and-after images.
- Project specifications.

## 10.2 Capability and service catalogue

Create a dedicated section called:

**Our Capabilities & Services**

Construction companies should be able to showcase projects they are capable of undertaking, even without completed portfolio examples.

Example capability offerings:

- We Build Modern Residential Houses.
- We Construct Multi-Storey Apartment Buildings.
- We Build Luxury Villas.
- We Construct Commercial Complexes.
- We Deliver Turnkey Building Projects.
- We Provide Design-and-Build Services.

Every capability offering should support:

- Title.
- Category.
- Description.
- Building types.
- Illustrative photographs.
- Architectural concepts.
- 3D renders.
- Service locations.
- Project size or scale, where provided.
- Estimated project capacity, where provided.
- Inquiry action.

### Critical distinction

Clearly distinguish:

- Completed Work.
- Ongoing Work.
- Upcoming Projects.
- Concept Designs.
- Capabilities and Services.

Do not allow a conceptual architectural image to be presented as proof of a completed building.

This distinction must be visible both in the vendor dashboard and public storefront.

---

# 11. SAVED PROPERTIES AND CUSTOMER INTERACTIONS

Build functional buyer-facing interactions.

Visitors must be able to:

- Save properties.
- Remove saved properties.
- View their saved properties.
- Share property links.
- Compare apartments.
- Submit inquiries.
- Request viewing appointments.
- Request construction consultations.
- Request construction quotations.

Use localStorage to retain suitable demo information.

Provide:

- Form validation.
- Confirmation messages.
- Toast notifications.
- Empty states.
- Success states.
- Useful feedback for errors.

Use browser sharing functionality where available, with a copy-link fallback.

---

# 12. MULTI-TENANT VENDOR ADMIN PORTAL

Build a sophisticated SaaS-style administration dashboard.

It must support multiple independent property developers and construction companies.

Different vendor accounts must have separate business workspaces.

Create at least FOUR demonstration vendor accounts:

1. Prime Residences — Property Developer.
2. Ivory Developments — Property Developer.
3. Meridian Builders — Construction Company.
4. Sterling Projects — Property Development and Construction Company.

These are demonstration businesses and their information can be fictional.

## 12.1 Demo login and account selection

Create a professional vendor login/demo entry experience.

Allow the user to select or log into one of the sample vendor accounts.

For the prototype, use mock authentication.

Each vendor must have a unique tenant ID.

Switching vendor accounts must update:

- Company name.
- Logo.
- Dashboard data.
- Projects.
- Properties.
- Apartment units.
- Media.
- Services.
- Construction portfolio.
- Inquiries.
- Viewing requests.
- Consultation requests.
- Settings.

Vendor A must not be able to see or modify Vendor B's information through the interface.

Demonstrate tenant separation using JavaScript filtering and tenant-aware data management.

This is only a frontend demonstration, not production-grade security.

## 12.2 Dashboard design

Use a contemporary enterprise SaaS dashboard design.

Include:

- Collapsible left sidebar.
- Top navigation.
- Breadcrumbs.
- Search.
- Notification dropdown.
- User profile menu.
- Dashboard cards.
- Professional tables.
- Filters.
- Status labels.
- Action dropdowns.
- Responsive forms.
- Modal dialogs.
- Toast notifications.

Use the WeGaat brand colours while ensuring the dashboard is optimized for daily business operations.

### Modern dashboard interactions

Include:

- Subtle icon shake/wiggle when hovering over sidebar icons.
- Smooth sidebar collapse and expansion.
- Animated active menu indicators.
- Elegant button hover transitions.
- Card hover effects.
- Smooth modal transitions.
- Responsive navigation.
- Subtle icon animations.
- Clear loading and feedback states.

The icon wiggle animation must be short, subtle, and professional.

Respect `prefers-reduced-motion`.

Do not animate everything unnecessarily.

---

# 13. VENDOR DASHBOARD: PROPERTY DEVELOPERS

For vendors classified as property developers, provide the following administration sections.

## 13.1 Overview

Display dashboard statistics:

- Total developments.
- Published properties.
- Draft properties.
- Available units.
- Reserved units.
- Sold units.
- Total inquiries.
- Pending viewing requests.

Include:

- Recent activity.
- Recent inquiries.
- Development performance.
- Available units overview.
- Recently added properties.

Use realistic mock data.

## 13.2 Project management

Allow vendors to:

- Create developments.
- Edit developments.
- View project details.
- Delete developments with confirmation.
- Publish projects.
- Unpublish projects.
- Search and filter projects.

Project information should include:

- Name.
- Description.
- Location.
- Property category.
- Developer.
- Development status.
- Expected completion date.
- Main project image.
- Project media.
- Total unit count.
- Available unit count.
- Amenities.

## 13.3 Apartment management

Allow vendors to manage individual apartment units.

Unit fields:

- Unit identifier.
- Development/project.
- Unit type.
- Bedrooms.
- Bathrooms.
- Floor area.
- Floor number.
- Price.
- Availability.
- Description.
- Images.
- Floor plan.

Support creating, editing, deleting, and updating apartment availability.

## 13.4 Media library

Create a professional digital asset management interface.

Support media categories:

- Property Photography.
- Exterior Photography.
- Interior Photography.
- Architectural Renders.
- Interior Renders.
- Floor Plans.
- Site Plans.
- Other Project Media.

Allow vendors to:

- Upload images.
- Preview images.
- Categorize images.
- Assign media to a project.
- Assign media to an apartment unit.
- Set the primary project image.
- Remove media.

For the prototype, support browser-based local image previews.

Do not store large image files directly in localStorage. Use temporary object URLs for previews and persist appropriate metadata and image references only.

## 13.5 Business profile

Allow vendors to manage:

- Company name.
- Logo.
- Cover image.
- Description.
- Email.
- Phone.
- Physical address.
- Website.
- Social media links.
- Business locations.

Their public storefront profile should reflect the updated information.

---

# 14. VENDOR DASHBOARD: CONSTRUCTION COMPANIES

Construction companies should use the same admin portal but see a dashboard tailored to their business type.

## 14.1 Construction dashboard

Include:

- Total projects.
- Completed projects.
- Ongoing projects.
- Upcoming projects.
- Published services.
- Total inquiries.
- Pending consultation requests.
- Pending quotation requests.

Show recent projects and recent customer inquiries.

## 14.2 Portfolio management

Navigation:

- All Projects.
- Add New Project.
- Completed Projects.
- Ongoing Projects.
- Upcoming Projects.
- Concept Designs.

Provide full project CRUD functionality.

Support project galleries, descriptions, images, locations, specifications, and status updates.

## 14.3 Services and capabilities

Navigation:

- All Services.
- Add New Service.
- Building Specialties.
- Capabilities Catalogue.

Allow the vendor to add, edit, delete, publish, and unpublish service offerings.

The service catalogue must operate independently of the completed project portfolio.

A company must be able to have several published capabilities even when it has zero completed portfolio projects.

## 14.4 Construction media management

Support:

- Completed project photographs.
- Ongoing project photographs.
- Architectural designs.
- Conceptual building renders.
- Floor plans.
- Building elevations.
- Project galleries.

Include categories and previews.

## 14.5 Construction inquiries

Create a dedicated inquiry management page.

Display:

- Customer name.
- Email.
- Phone.
- Requested service.
- Project type.
- Location.
- Estimated budget, if provided.
- Inquiry date.
- Status.

Allow vendors to:

- View inquiries.
- Update status.
- Add internal notes.
- Mark as Contacted.
- Mark as Quotation Requested.
- Mark as Negotiating.
- Mark as Converted.
- Mark as Closed.

## 14.6 Consultation and quotation requests

Create a dedicated management interface for:

- Construction consultations.
- Building project inquiries.
- Quotation requests.

Allow the vendor to review and update request statuses.

---

# 15. COMBINED PROPERTY AND CONSTRUCTION VENDORS

A company that both develops and constructs buildings must have access to both sets of features.

For example, Sterling Projects should be able to:

- Publish apartment developments.
- Manage apartment units.
- Upload building photographs.
- Manage architectural renders.
- Showcase completed construction projects.
- Publish construction services.
- Maintain its company profile.
- Receive property inquiries.
- Receive construction consultation requests.

Use a business-type-aware dashboard that only displays relevant sections.

Do not force all vendors into an identical administration interface.

---

# 16. CONSTRUCTION INQUIRY AND QUOTATION FORMS

Create customer-facing forms on construction company profiles and service pages.

Fields should include:

- Full name.
- Email.
- Phone number.
- Project type.
- Desired project location.
- Estimated budget, optional.
- Approximate project size, optional.
- Description of requirements.
- Preferred consultation method.
- Additional information.

When submitted:

1. Validate the form.
2. Create a mock construction inquiry record.
3. Associate it with the correct vendor.
4. Persist it in localStorage.
5. Show a success confirmation.
6. Make it available in the correct vendor dashboard.

No actual email delivery, payment processing, or backend communication is necessary.

---

# 17. SHARED DATA AND MARKETPLACE BEHAVIOUR

The storefront and vendor portal must share a consistent JavaScript mock data store.

Create well-structured objects and arrays for:

### Vendors

- id
- businessName
- vendorType
- logo
- coverImage
- description
- email
- phone
- address
- locationsServed
- createdAt
- status

### Property Projects

- id
- vendorId
- name
- slug
- description
- location
- propertyType
- developmentStatus
- completionDate
- coverImage
- amenities
- totalUnits
- publicationStatus
- featured

### Apartment Units

- id
- vendorId
- projectId
- unitNumber
- unitType
- bedrooms
- bathrooms
- floorArea
- floor
- price
- availabilityStatus
- description
- floorPlan
- gallery

### Media

- id
- vendorId
- projectId
- unitId
- url
- mediaType
- title
- isPrimary

### Construction Projects

- id
- vendorId
- name
- description
- category
- location
- clientName
- constructionStatus
- startDate
- completionDate
- constructionScope
- specifications
- gallery
- coverImage

### Construction Services and Capabilities

- id
- vendorId
- title
- category
- description
- buildingTypes
- locationsServed
- illustrativeImages
- conceptDesigns
- projectScale
- publicationStatus

### Property Inquiries

- id
- vendorId
- projectId
- unitId
- buyerName
- email
- phone
- message
- status
- createdAt

### Construction Inquiries

- id
- vendorId
- serviceId
- projectId
- customerName
- email
- phone
- projectType
- location
- estimatedBudget
- description
- status
- createdAt

### Viewing Requests

- id
- vendorId
- projectId
- unitId
- buyerName
- email
- phone
- requestedDate
- requestedTime
- status

### Saved Properties

Store buyer favourite property IDs.

All records must have consistent relationships.

## 17.1 Important end-to-end demonstration workflows

Implement these workflows:

**Property workflow**

1. Vendor logs in.
2. Vendor creates an apartment development.
3. Vendor creates apartment units.
4. Vendor uploads photographs and architectural renders.
5. Vendor publishes the development.
6. The published development appears in the public storefront.
7. Buyer opens the development.
8. Buyer explores individual apartment units.
9. Buyer submits an inquiry or viewing request.
10. The vendor sees the inquiry in its dashboard.
11. The vendor updates its status.

**Construction workflow**

1. Construction company logs in.
2. Company creates a completed project or a capability/service offering.
3. Company uploads photographs or architectural designs.
4. Company publishes its profile content.
5. The published content appears on its public storefront profile.
6. A prospective client explores the company.
7. Client submits a consultation or quotation request.
8. The correct company sees the inquiry in its admin dashboard.
9. The company updates the inquiry status.

All workflows must operate using JavaScript and localStorage.

Published listings must be reflected in the storefront immediately in the prototype.

Keep the property and construction data separate where their business requirements differ, while sharing vendor identity and common media utilities.

---

# 18. DEMONSTRATION CONTENT AND PHOTOGRAPHY

A premium marketplace must look populated.

Do not leave the application looking empty.

Create realistic mock content.

Minimum demonstration catalogue:

- Four vendor accounts.
- At least ten apartment developments.
- At least twenty individual apartment units.
- Multiple apartment types.
- Several property locations.
- Completed properties.
- Under-construction developments.
- Off-plan developments.
- At least three construction company profiles.
- At least six construction portfolio projects.
- Multiple construction service/capability offerings.
- Several customer inquiries.
- Several viewing and consultation requests.

Include both existing-property photography and architectural concepts.

Use varied, high-quality imagery showing:

- Luxury apartment exteriors.
- Modern condominium buildings.
- High-end interiors.
- Living rooms.
- Kitchens.
- Bedrooms.
- Balcony views.
- Rooftop terraces.
- Swimming pools.
- Architectural building renders.
- Apartment floor plans.
- Luxury residential houses.
- Commercial complexes.
- Completed construction projects.
- Building interiors and exteriors.

Do not repeat the same image across the entire website.

Use appropriate image fallbacks.

Ensure that image source URLs are valid and that broken external images do not ruin the interface.

Use suitable royalty-free imagery or reliable image sources.

Clearly label fictional demonstration data.

---

# 19. FUNCTIONALITY AND INTERACTION REQUIREMENTS

This is a prototype, but it must behave like a functional frontend application.

Implement:

### Storefront

- Working navigation.
- Search.
- Filters.
- Sorting.
- Property discovery.
- Development details.
- Apartment unit details.
- Construction company discovery.
- Construction company profiles.
- Construction portfolio galleries.
- Service details.
- Image lightboxes.
- Saved properties.
- Property comparisons.
- Inquiry forms.
- Viewing requests.
- Construction consultations.
- Quotation requests.

### Vendor Admin

- Demo login.
- Vendor account switching.
- Tenant-specific workspaces.
- Dashboard statistics.
- Property CRUD.
- Development CRUD.
- Apartment unit CRUD.
- Media previews.
- Construction project CRUD.
- Services and capabilities CRUD.
- Inquiry management.
- Viewing request management.
- Consultation request management.
- Business profile management.
- Status management.

### General interactions

- Modal dialogs.
- Confirmation dialogs.
- Toast notifications.
- Form validation.
- Responsive dropdowns.
- Search controls.
- Active navigation states.
- Empty states.
- Loading feedback where appropriate.
- Browser history support.
- localStorage persistence.

Every visible interactive button or link must have a functional action.

Do not include decorative buttons that do nothing.

If a feature is simulated, provide appropriate feedback and keep the simulated behaviour consistent.

---

# 20. SINGLE-PAGE NAVIGATION AND APPLICATION EXPERIENCE

Because everything is in one `index.html`, implement a lightweight JavaScript view management system.

The application should behave like a polished single-page application.

When the user opens `index.html`, display the public WeGaat storefront by default.

The vendor portal should be accessible through the navigation or a clearly visible vendor sign-in action.

Switch between application views without reloading the entire page.

Support logical views for:

**Storefront**
- Homepage.
- Explore Properties.
- Property Details.
- Apartment Developments.
- Development Details.
- Saved Properties.
- Construction Companies.
- Construction Company Profile.
- Construction Project Details.
- Construction Service Details.
- Contact.

**Vendor Portal**
- Login.
- Dashboard.
- Projects.
- Apartments and Units.
- Media Library.
- Construction Portfolio.
- Services and Capabilities.
- Inquiries.
- Viewing Requests.
- Consultations and Quotations.
- Business Profile.
- Settings.

Use clear JavaScript routing or view-management functions.

Implement browser history and URL hash navigation where practical.

The navigation should feel seamless and professional.

---

# 21. RESPONSIVE DESIGN AND ACCESSIBILITY

All experiences must work properly on:

- Large desktop screens.
- Standard laptop screens.
- Tablets.
- Mobile phones.

The storefront must be particularly polished on mobile.

Pay attention to:

- Property images.
- Search interfaces.
- Property information.
- Galleries.
- Inquiry forms.
- Company profiles.

For dashboards, implement:

- Collapsible sidebar.
- Mobile navigation.
- Horizontal table handling.
- Responsive forms.
- Properly arranged dashboard cards.
- Accessible modal behaviour.

Do not merely shrink the desktop interface.

Create intentional mobile layouts.

Use semantic HTML, proper input labels, visible focus states, and accessible button labels.

Respect reduced-motion user preferences.

---

# 22. CODE ORGANIZATION WITHIN INDEX.HTML

Although only one physical file is permitted, maintain a modular code structure.

Organize the embedded CSS into sections:

1. CSS design tokens.
2. Global styles.
3. Typography.
4. Navigation.
5. Storefront styles.
6. Property card styles.
7. Property detail styles.
8. Construction company styles.
9. Vendor dashboard styles.
10. Forms and tables.
11. Modals and notifications.
12. Animations.
13. Responsive breakpoints.

Organize JavaScript into logical modules or clearly separated sections:

1. Application initialization.
2. Mock data.
3. LocalStorage service.
4. Navigation and routing.
5. Shared UI utilities.
6. Storefront logic.
7. Property management.
8. Construction marketplace logic.
9. Vendor authentication simulation.
10. Multi-tenant logic.
11. Vendor dashboard logic.
12. Media management.
13. Inquiry management.
14. Notification handling.
15. Form validation.

Use reusable rendering functions.

Avoid unnecessary duplicated HTML strings and giant event handlers.

Use event delegation where appropriate.

Add clear code comments.

Ensure initialization works correctly on page load and when navigating between views.

---

# 23. DEVELOPMENT PRIORITIES

Build the prototype in the following priority order.

### PHASE 1 — BRAND AND DESIGN SYSTEM

Establish the WeGaat visual identity, colour tokens, typography, buttons, navigation, cards, forms, dashboard components, and responsive conventions.

### PHASE 2 — PREMIUM STOREFRONT

Build the homepage, property discovery, developments, property details, construction company directory, company profiles, portfolios, and inquiry experiences.

Prioritize the overall visual quality.

### PHASE 3 — VENDOR ADMINISTRATION

Build vendor authentication simulation, tenant switching, dashboards, property management, construction management, media libraries, and business profiles.

### PHASE 4 — FUNCTIONAL INTERACTIONS

Connect the storefront and administration experiences through the shared mock data store.

Implement all CRUD operations, inquiry workflows, filters, navigation, and localStorage behaviour.

### PHASE 5 — RESPONSIVENESS AND QUALITY ASSURANCE

Test every major page and workflow.

Fix broken links, buttons, forms, layout issues, and console errors.

Ensure the application is presentable and usable on desktop and mobile.

---

# 24. FINAL ACCEPTANCE CRITERIA

The prototype is only complete when these conditions have been satisfied.

## Public Storefront

- Premium luxury real estate design.
- Professional homepage.
- Apartment and condominium discovery.
- Individual property details.
- Multiple apartment units per development.
- Actual photographs and architectural render classification.
- Floor plans and image galleries.
- Saved properties.
- Functional inquiry and viewing requests.
- Construction company directory.
- Professional construction company profiles.
- Completed project portfolios.
- Ongoing project displays.
- Concept design displays.
- Construction capabilities and service catalogue.
- Consultation and quotation inquiries.

## Multi-Tenant Vendor Portal

- Professional SaaS dashboard layout.
- Multiple demonstration vendors.
- Vendor-specific workspaces.
- Tenant-aware data separation.
- Property development management.
- Apartment unit management.
- Property media management.
- Construction portfolio management.
- Construction services and capabilities management.
- Inquiry and lead management.
- Viewing and consultation management.
- Business profile management.
- Functional persistence of suitable demo changes.

## Technical requirements

- Exactly one HTML file: `index.html`.
- HTML, CSS, Vanilla JavaScript, and Bootstrap 5.
- No frontend framework.
- No separate application directories for the prototype.
- No external backend dependency.
- Shared mock data.
- localStorage persistence.
- Functional navigation.
- No major broken controls.
- Responsive design.
- Organized source code.
- Clear instructions for opening and running the prototype locally.

---

# 25. FINAL CREATIVE DIRECTION

This is the most important instruction.

Think like a senior UI/UX designer who has been commissioned to build a premium international real estate and construction marketplace.

The resulting design should not look like an AI-generated website.

Do not use generic dashboard templates.

Do not simply place Bootstrap cards on every page.

Be intentional with:

- Property photography.
- Architectural visualizations.
- Image composition.
- Typography.
- Whitespace.
- Layout hierarchy.
- Information density.
- Navigation.
- Micro-interactions.
- Premium branding.
- Dashboard usability.

The storefront should evoke luxury, aspiration, confidence, and exclusivity.

The vendor dashboard should feel like serious professional software used by established property developers and construction businesses.

The construction company experience should communicate expertise, capability, craftsmanship, and professional credibility.

Give the storefront and vendor administration their own distinct UX identities while preserving one consistent WeGaat brand.

Do not sacrifice visual quality simply because this is a prototype.

Build the actual working frontend, not just a visual concept.

Make the prototype impressive enough to demonstrate the commercial potential of WeGaat to prospective partners and investors.

**FINAL DELIVERABLE: ONE COMPLETE, BEAUTIFULLY DESIGNED, RESPONSIVE, INTERACTIVE `index.html` FILE CONTAINING THE WEGAAT STOREFRONT AND MULTI-TENANT VENDOR ADMIN PORTAL.**

**Brand: WeGaat.**

**Business: Premium Real Estate and Construction Marketplace.**

**Technology: HTML5, CSS3, Vanilla JavaScript, and Bootstrap 5.**

**Design direction: Premium, Luxury, Corporate, Architectural, Professional.**

**Prototype architecture: One HTML file.**