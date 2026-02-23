# S3 File Upload Migration - Summary

## Overview
Successfully migrated from local file storage to AWS S3 for organization and campus logo uploads.

## Changes Made

### 1. **Dependencies Added**
```json
"@aws-sdk/client-s3": "^3.995.0",
"@aws-sdk/lib-storage": "^3.995.0"
```

### 2. **New Files Created**

#### `src/utils/s3.ts`
Utility functions for S3 operations:
- `uploadFileToS3(file, folder)` - Upload single file to S3
- `uploadFilesToS3(files, folder)` - Upload multiple files to S3
- `deleteFileFromS3(key)` - Delete file from S3

Features:
- Automatic unique filename generation
- Folder-based organization (organizations/, campuses/)
- Public-read ACL for direct access
- Error handling and logging

#### `AWS_S3_SETUP.md`
Complete setup guide including:
- S3 bucket creation
- IAM user setup
- Bucket policy configuration
- Environment variables
- Testing instructions

### 3. **Modified Files**

#### `src/config/env.ts`
Added AWS S3 configuration:
```typescript
AWS_REGION: z.string().default('us-east-1'),
AWS_ACCESS_KEY_ID: z.string().min(1),
AWS_SECRET_ACCESS_KEY: z.string().min(1),
AWS_S3_BUCKET: z.string().min(1),
```

#### `src/middleware/upload.middleware.ts`
- Changed from disk storage to memory storage
- Removed file system operations
- Files now stored in memory buffer for S3 upload

#### `src/modules/organization/organization.controller.ts`
- Updated `uploadOrganizationLogo` to use S3
- Upload to `organizations/` folder
- Returns S3 URL instead of local path
- Automatic old file deletion from S3

#### `src/modules/campus/campus.controller.ts`
- Updated `uploadCampusLogo` to use S3
- Upload to `campuses/` folder
- Returns S3 URL instead of local path
- Automatic old file deletion from S3

#### `src/server.ts`
- Removed static file serving (`/uploads`)
- Removed `path` import (no longer needed)
- Files now served directly from S3

#### `.env.example`
Added AWS configuration template:
```env
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_aws_access_key_id
AWS_SECRET_ACCESS_KEY=your_aws_secret_access_key
AWS_S3_BUCKET=your_s3_bucket_name
```

## API Changes

### Organization Logo Upload
```http
PATCH /api/organizations/:id/logo
Content-Type: multipart/form-data

Field: logo (file)
```

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "123",
    "name": "ABC Organization",
    "logo": "https://bucket.s3.region.amazonaws.com/organizations/logo-123.png",
    ...
  }
}
```

### Campus Logo Upload
```http
PATCH /api/campuses/:id/logo
Content-Type: multipart/form-data

Field: logo (file)
```

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "456",
    "name": "Main Campus",
    "logo": "https://bucket.s3.region.amazonaws.com/campuses/logo-456.png",
    ...
  }
}
```

## Benefits

### Scalability
- No local disk space limitations
- Distributed storage across AWS infrastructure
- Automatic scaling with usage

### Performance
- CDN integration ready (CloudFront)
- Global edge locations for faster delivery
- Reduced server load (no file serving)

### Reliability
- 99.999999999% (11 9's) durability
- Automatic redundancy across multiple facilities
- Versioning support for file recovery

### Cost Effective
- Pay only for what you use
- ~$0.023 per GB/month
- Example: 5GB storage + 100k monthly views = $0.20/month

### Security
- IAM-based access control
- Encryption at rest (optional)
- Bucket policies for fine-grained permissions
- Access logging and monitoring

## Frontend Impact

**No changes required!** Frontend continues to work as before:
- Same upload endpoints
- Same form data format
- Response now contains S3 URLs instead of local paths
- Images load directly from S3 (faster, more reliable)

## Migration Steps

### For New Deployments
1. Follow `AWS_S3_SETUP.md`
2. Add AWS credentials to `.env`
3. Deploy and test

### For Existing Deployments
1. Set up S3 bucket following guide
2. Add AWS credentials to `.env`
3. Restart service
4. (Optional) Migrate existing local files:
   ```bash
   aws s3 sync ./uploads s3://bucket/organizations/ --acl public-read
   ```
5. Update database records if needed

## Testing

```bash
# 1. Upload organization logo
curl -X PATCH http://localhost:3002/api/organizations/ORG_ID/logo \
  -H "Cookie: accessToken=TOKEN" \
  -F "logo=@./test-logo.png"

# 2. Upload campus logo
curl -X PATCH http://localhost:3002/api/campuses/CAMPUS_ID/logo \
  -H "Cookie: accessToken=TOKEN" \
  -F "logo=@./test-logo.png"

# 3. Verify URL in response
# 4. Open URL in browser to confirm public access
```

## Rollback Plan

If needed to rollback to local storage:
1. Revert `src/middleware/upload.middleware.ts` to disk storage
2. Revert controller changes to use local paths
3. Re-add static file serving in `src/server.ts`
4. Remove AWS dependencies from `package.json`

## Next Steps (Optional Enhancements)

1. **CloudFront CDN**: Set up for faster global delivery
2. **Image Optimization**: Resize/compress images before upload
3. **Signed URLs**: For private files with temporary access
4. **S3 Lifecycle Policies**: Auto-archive old files to Glacier
5. **Lambda Triggers**: Automatic thumbnail generation on upload
6. **Monitoring**: CloudWatch metrics for upload tracking

## Support

For issues or questions:
1. Check `AWS_S3_SETUP.md` troubleshooting section
2. Verify environment variables are correct
3. Check IAM permissions
4. Review CloudWatch logs for detailed errors
