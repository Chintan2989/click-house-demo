import { Response, NextFunction } from 'express';
import type { AuthRequest } from '../../middleware/auth.middleware';
import * as organizationService from './organization.service';
import { uploadFileToS3, deleteFileFromS3 } from '../../utils/s3';

export const createOrganization = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.user?.id || req.body.owner;
    console.log('Creating organization with owner:', req.user);
    const organization = await organizationService.createOrganization({
      ...req.body,
      owner: userId,
    });
    res.status(201).json({ success: true, data: organization });
  } catch (err) {
    next(err);
  }
};

export const getOrganization = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const organization = await organizationService.getOrganizationById(req.params['id']!);
    res.json({ success: true, data: organization });
  } catch (err) {
    next(err);
  }
};

export const getMyOrganization = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // Support both authenticated user and internal service call with x-user-id header
    const userId = req.user?.id || req.headers['x-user-id'] as string;
    if (!userId) {
      res.status(401).json({ success: false, message: 'User ID required' });
      return;
    }
    const organization = await organizationService.getOrganizationByOwner(userId);
    res.json({ success: true, data: organization });
  } catch (err) {
    next(err);
  }
};

export const listOrganizations = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const page = parseInt(req.query['page'] as string ?? '1', 10);
    const limit = parseInt(req.query['limit'] as string ?? '10', 10);
    const result = await organizationService.getAllOrganizations(page, limit);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

export const updateOrganization = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const organization = await organizationService.updateOrganization(
      req.params['id']!,
      req.body
    );
    res.json({ success: true, data: organization });
  } catch (err) {
    next(err);
  }
};

export const deleteOrganization = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    await organizationService.deactivateOrganization(req.params['id']!);
    res.json({ success: true, message: 'Organization deactivated successfully' });
  } catch (err) {
    next(err);
  }
};

export const uploadOrganizationLogo = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({ success: false, message: 'No file uploaded' });
      return;
    }

    const organizationId = req.params['id']!;

    // Get existing organization to delete old logo if exists
    const existingOrg = await organizationService.getOrganizationById(organizationId);
    if (existingOrg?.logo) {
      // Delete old logo from S3 (don't await, fire and forget)
      deleteFileFromS3(existingOrg.logo).catch(console.error);
    }

    // Upload new logo to S3
    const { url } = await uploadFileToS3(req.file, 'organizations');

    // Update organization with new logo URL
    const updatedOrganization = await organizationService.updateOrganization(organizationId, {
      logo: url,
    });

    res.json({ success: true, data: updatedOrganization });
  } catch (err) {
    next(err);
  }
};
