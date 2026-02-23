# AWS S3 Setup Guide for CampusOra Data Service

## Overview
Organization and campus logos are now stored in AWS S3 instead of local file system for better scalability and reliability.

## Prerequisites
1. AWS Account
2. AWS IAM User with S3 permissions
3. S3 Bucket created

## Step 1: Create S3 Bucket

1. Log in to AWS Console → S3
2. Click "Create Bucket"
3. Choose a unique bucket name (e.g., `campusora-uploads`)
4. Select your preferred region (e.g., `us-east-1`)
5. **Block Public Access settings**: Uncheck "Block all public access" (we need public-read for images)
6. Enable versioning (optional but recommended)
7. Create bucket

## Step 2: Configure Bucket Policy

Add this policy to allow public read access:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadGetObject",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::YOUR_BUCKET_NAME/*"
    }
  ]
}
```

Replace `YOUR_BUCKET_NAME` with your actual bucket name.

## Step 3: Create IAM User

1. Go to IAM → Users → Create User
2. User name: `campusora-s3-uploader`
3. Attach policies directly:
   - `AmazonS3FullAccess` (or create custom policy with put/delete permissions)

Custom policy example:
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3:PutObject",
        "s3:PutObjectAcl",
        "s3:DeleteObject",
        "s3:GetObject"
      ],
      "Resource": "arn:aws:s3:::YOUR_BUCKET_NAME/*"
    }
  ]
}
```

## Step 4: Generate Access Keys

1. Select your IAM user
2. Go to "Security credentials" tab
3. Click "Create access key"
4. Choose "Application running outside AWS"
5. Copy Access Key ID and Secret Access Key

## Step 5: Update Environment Variables

Add these to your `.env` file:

```env
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_access_key_id_here
AWS_SECRET_ACCESS_KEY=your_secret_access_key_here
AWS_S3_BUCKET=campusora-uploads
```

## Step 6: Test Upload

Use the organization or campus logo upload endpoints:

```bash
# Upload organization logo
curl -X PATCH \
  http://localhost:3002/api/organizations/{id}/logo \
  -H "Cookie: accessToken=YOUR_TOKEN" \
  -F "logo=@/path/to/image.png"

# Upload campus logo
curl -X PATCH \
  http://localhost:3002/api/campuses/{id}/logo \
  -H "Cookie: accessToken=YOUR_TOKEN" \
  -F "logo=@/path/to/image.png"
```

## Features

### Automatic Folder Organization
- Organizations: `organizations/logo-name-timestamp-random.ext`
- Campuses: `campuses/logo-name-timestamp-random.ext`

### Automatic Old File Deletion
When uploading a new logo, the old logo is automatically deleted from S3.

### Supported File Types
- JPEG/JPG
- PNG
- GIF
- WebP
- Max size: 5MB

### Public Access
All uploaded files are publicly accessible via their S3 URLs:
```
https://your-bucket.s3.your-region.amazonaws.com/organizations/logo-123.png
```

## Security Best Practices

1. **Never commit credentials**: Keep `.env` in `.gitignore`
2. **Use IAM roles in production**: When deploying to AWS (EC2, ECS, Lambda)
3. **Rotate access keys**: Regularly rotate IAM access keys
4. **Enable bucket versioning**: Protect against accidental deletions
5. **Set up CloudFront**: Use CDN for better performance and DDoS protection
6. **Enable server-side encryption**: Encrypt files at rest

## Cost Estimation

### S3 Standard Pricing (us-east-1):
- Storage: $0.023 per GB/month
- PUT requests: $0.005 per 1,000 requests
- GET requests: $0.0004 per 1,000 requests

### Example:
- 1,000 organizations with logos (avg 500KB each)
- 10,000 campuses with logos (avg 500KB each)
- Total storage: ~5.5GB = **$0.13/month**
- Monthly views: 100,000 = **$0.04/month**
- **Total: ~$0.20/month**

## Troubleshooting

### Error: "Access Denied"
- Check IAM user has correct permissions
- Verify access keys are correct
- Ensure bucket policy allows PutObject

### Error: "Bucket not found"
- Check bucket name is correct
- Verify region matches bucket region
- Ensure bucket exists

### Images not loading
- Check bucket policy allows public read
- Verify CORS configuration if accessing from browser
- Check CloudFront distribution if using CDN

## Migration from Local Storage

If you have existing local files in `/uploads`:

```bash
# Use AWS CLI to bulk upload
aws s3 sync ./uploads s3://your-bucket/organizations/ --acl public-read
```

Then update database records to use S3 URLs instead of local paths.
