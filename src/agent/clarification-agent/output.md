# Page Architecture Proposal

## Pages

### 1. **Landing Page** - Introduction & Template Selection ✅
**Rationale**: Serves as the entry point for all users, providing context about GDPR compliance and allowing template selection before starting assessment
**Key Sections & Modals**:
- **Hero Section**: GDPR compliance overview and value proposition
- **Template Gallery**: Visual display of available questionnaire templates
- **Quick Start Section**: Direct access for returning users
- **Template Details Modal**: Detailed description of each template's focus areas

### 2. **Questionnaire Setup** - Law Selection & Scope Definition ❓ *Assumed*
**Rationale**: Dedicated page for users to define assessment scope by selecting applicable laws and jurisdictions before answering questions
**Key Sections & Modals**:
- **Jurisdiction Selector**: Choose countries/laws (GDPR, CCPA, etc.)
- **Business Scope**: Define company size, industry, data types processed
- **Assessment Type**: Choose between comprehensive or focused evaluation
- **Help Modal**: Guidance on selecting appropriate laws and scope

### 3. **Questionnaire Interface** - Main Assessment Page ✅
**Rationale**: Core interaction page where users answer compliance questions, requiring focused attention and clear navigation
**Key Sections & Modals**:
- **Progress Tracker**: Visual indicator of completion status
- **Question Display**: Current question with context and options
- **Answer Input**: Multiple choice, text input, or file upload areas
- **Navigation Controls**: Previous/Next/Save buttons
- **Law Reference Modal**: Quick access to relevant legal text
- **Save Progress Modal**: Confirmation when pausing assessment

### 4. **Results Dashboard** - Analysis & Recommendations ✅
**Rationale**: Presents comprehensive analysis of compliance status with actionable recommendations, serving as the primary value delivery
**Key Sections & Modals**:
- **Compliance Score**: Overall rating with breakdown by category
- **Risk Assessment**: High/medium/low priority issues
- **Action Plan**: Step-by-step improvement recommendations
- **Legal References**: Specific law citations for each finding
- **Export Modal**: Options to download report in various formats
- **Share Results Modal**: Secure sharing capabilities

### 5. **User Dashboard** - Assessment History & Management ❓ *Assumed*
**Rationale**: Central hub for returning users to manage multiple assessments, track progress, and access previous results
**Key Sections & Modals**:
- **Assessment History**: List of previous and ongoing evaluations
- **Progress Tracking**: Status of current assessments
- **Template Library**: Access to additional questionnaire templates
- **New Assessment Modal**: Quick start for new evaluations
- **Delete Confirmation Modal**: Remove old assessments

### 6. **Resources & Learning** - Educational Content ❓ *Assumed*
**Rationale**: Separate page for GDPR education and best practices to support continuous learning without cluttering the assessment flow
**Key Sections & Modals**:
- **GDPR Guide**: Comprehensive compliance overview
- **Best Practices**: Industry-specific recommendations
- **Case Studies**: Real-world compliance examples
- **Glossary Modal**: Definitions of legal and technical terms

## User Workflows

### Primary Workflow (New User)
[Landing Page] → [Questionnaire Setup] → [Questionnaire Interface] → [Results Dashboard] → [User Dashboard]

### Secondary Workflow (Returning User)
[User Dashboard] → [Questionnaire Setup] → [Questionnaire Interface] → [Results Dashboard] → [User Dashboard]

### Alternative Workflow (Direct Access to Results)
[Results Dashboard] (via direct link/share) → [User Dashboard] → [Questionnaire Interface] (for updates)

### Learning-Focused Workflow
[Landing Page] → [Resources & Learning] → [Questionnaire Setup] → [Questionnaire Interface] → [Results Dashboard]

## Page Relationships
- **Landing Page** serves as the main entry point accessible from all pages
- **User Dashboard** acts as the navigation hub for authenticated users
- **Questionnaire Interface** can be accessed from Setup or resumed from Dashboard
- **Results Dashboard** can be reached directly via share links or from completed assessments
- **Resources & Learning** is accessible throughout the application for context

## Assumptions Made
- ❓ Separate setup page needed for law selection and scope definition
- ❓ Returning users need a dashboard for assessment management
- ❓ Educational resources warrant a dedicated page rather than integrated sections
- ❓ Multiple questionnaire templates will be available
- ❓ Users may want to share results directly without authentication

## Key Interactions
- **Template Selection**: Choosing appropriate GDPR assessment scope
- **Law & Jurisdiction Configuration**: Defining applicable legal frameworks
- **Question Answering**: Providing compliance status through various input methods
- **Progress Tracking**: Monitoring completion status during assessment
- **Results Analysis**: Reviewing compliance gaps and improvement recommendations
- **Report Management**: Exporting, sharing, and comparing assessment results