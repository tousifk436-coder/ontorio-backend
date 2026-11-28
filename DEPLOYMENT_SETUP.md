# Backend Standalone Deployment Setup

## For Standalone Backend Deployment

When deploying the backend separately from the main project, you need to copy the image files into the backend folder.

### Required Images:

Copy these 3 image files from `../src/` to `backend/images/`:

1. **logo.png** - Used in certificates
2. **signature.png** - Used in certificates  
3. **logot.png** - Used in transcripts

### Setup Steps:

1. Create an `images` folder inside the backend directory:
   ```
   backend/
   ├── images/           ← Create this folder
   │   ├── logo.png      ← Copy from ../src/logo.png
   │   ├── signature.png ← Copy from ../src/signature.png
   │   └── logot.png     ← Copy from ../src/logot.png
   ├── models/
   ├── public/
   ├── templates/
   ├── server.js
   └── ...
   ```

2. Copy the image files:
   ```bash
   # Windows (CMD)
   mkdir backend\images
   copy src\logo.png backend\images\
   copy src\signature.png backend\images\
   copy src\logot.png backend\images\

   # Windows (PowerShell)
   New-Item -ItemType Directory -Path backend\images
   Copy-Item src\logo.png backend\images\
   Copy-Item src\signature.png backend\images\
   Copy-Item src\logot.png backend\images\
   ```

3. Install dependencies and run:
   ```bash
   cd backend
   npm install
   npm run dev
   ```

### Alternative: Place Images in Root

You can also place the images directly in the backend root folder:
```
backend/
├── logo.png          ← Place here
├── signature.png     ← Place here
├── logot.png         ← Place here
├── server.js
└── ...
```

The pdfGenerator.js will automatically find the images in either location.

### How It Works:

The `pdfGenerator.js` checks multiple paths in this order:
1. `backend/images/` (recommended for standalone)
2. `backend/assets/` 
3. `backend/` (root)
4. `../src/` (for monorepo structure)
5. `backend/templates/`

This allows the backend to work both standalone and within the main project structure.
