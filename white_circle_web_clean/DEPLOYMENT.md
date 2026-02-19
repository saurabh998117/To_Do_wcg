# Deploying White Circle Web App to Vercel

Vercel is the creators of Next.js and provides the easiest deployment experience.

## Prerequisites
1.  A [GitHub](https://github.com/), [GitLab](https://gitlab.com/), or [Bitbucket](https://bitbucket.org/) account.
2.  A [Vercel](https://vercel.com/) account (you can sign up using your GitHub account).

## Step 1: Push Code to Git
You need to put your code into a remote repository.

1.  **Initialize Git** (if you haven't already):
    ```bash
    git init
    git add .
    git commit -m "Initial commit"
    ```

2.  **Create a Repository** on GitHub/GitLab.
3.  **Push your code**:
    ```bash
    git remote add origin <your-repo-url>
    git branch -M main
    git push -u origin main
    ```

## Step 2: Import to Vercel
1.  Go to your [Vercel Dashboard](https://vercel.com/dashboard).
2.  Click **"Add New..."** -> **"Project"**.
3.  Select your Git provider (e.g., GitHub) and find the repository you just created.
4.  Click **"Import"**.

## Step 3: Configure Project
Vercel will automatically detect that this is a **Next.js** project.

1.  **Framework Preset**: Should be `Next.js`.
2.  **Root Directory**: `.` (default).
3.  **Environment Variables**:
    *   **For Demo Mode**: You don't need to add anything. The app defaults to `USE_MOCK=true` if not changed.
    *   **For Production (Real Firebase)**:
        *   Open `lib/config.ts` in your code and change `USE_MOCK` to `false`.
        *   Then in Vercel, you *could* add environment variables if you refactored the firebase config to use them (e.g., `NEXT_PUBLIC_FIREBASE_API_KEY`).
        *   *Simpler for now*: Just update `lib/firebase.ts` with your real keys before pushing.

## Step 4: Deploy
1.  Click **"Deploy"**.
2.  Wait ~1 minute for the build to complete.
3.  **Done!** You will get a live URL (e.g., `white-circle-web.vercel.app`).

## 🔄 Updating the App
Whenever you want to update the live site:
1.  Make changes in your code.
2.  Commit and push:
    ```bash
    git add .
    git commit -m "Update feature"
    git push
    ```
3.  Vercel will **automatically** detect the push and redeploy your app.
