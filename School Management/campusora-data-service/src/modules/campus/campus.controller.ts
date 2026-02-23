import { Response, NextFunction } from 'express';
import * as campusService from './campus.service';
import { AuthRequest } from '../../middleware/auth.middleware';
import { uploadFileToS3, deleteFileFromS3 } from '../../utils/s3';

export const getCampuses = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await campusService.getAllCampuses(
      req.user!.role,
      {
        page: Number(req.query['page']) || 1,
        limit: Number(req.query['limit']) || 10,
        search: req.query['search'] as string | undefined,
        organizationId: req.query['organizationId'] as string | undefined,
      }
    );
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

export const getCampus = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const campus = await campusService.getCampusById(
      req.params['id']!
    );
    res.json({ success: true, data: campus });
  } catch (err) {
    next(err);
  }
};

export const createCampus = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const campus = await campusService.createCampus({
      ...(req.body as Parameters<typeof campusService.createCampus>[0]),
      createdBy: req.user!.id,
    });
    res.status(201).json({ success: true, data: campus });
  } catch (err) {
    next(err);
  }
};

export const updateCampus = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const campus = await campusService.updateCampus(req.params['id']!, req.body as Parameters<typeof campusService.updateCampus>[1]);
    res.json({ success: true, data: campus });
  } catch (err) {
    next(err);
  }
};

export const deleteCampus = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    await campusService.deleteCampus(req.params['id']!);
    res.json({ success: true, message: 'Campus deactivated' });
  } catch (err) {
    next(err);
  }
};

export const getCampusByUserId = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    console.log('Fetching campus for user ID:', req.params['userId']);
    const campus = await campusService.getCampusByUserId(req.params['userId']!);
    res.json({ success: true, data: campus });
  } catch (err) {
    next(err);
  }
};

export const getCampusesByOrganization = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const campuses = await campusService.getCampusesByOrganization(req.params['organizationId']!);
    res.json({ success: true, data: campuses });
  } catch (err) {
    next(err);
  }
};

export const updateCampusSubscription = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    console.log('Campus ID:', req.params['campusId']);
    console.log('Subscription data:', req.body);
    const campus = await campusService.updateCampusSubscription(
      req.params['campusId']!,
      req.body as Parameters<typeof campusService.updateCampusSubscription>[1]
    );
    res.json({ success: true, data: campus });
  } catch (err) {
    next(err);
  }
};

export const uploadCampusLogo = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({ success: false, message: 'No file uploaded' });
      return;
    }

    const campusId = req.params['id']!;

    // Get existing campus to delete old logo if exists
    const existingCampus = await campusService.getCampusById(campusId);
    if (existingCampus?.logo) {
      // Delete old logo from S3 (don't await, fire and forget)
      deleteFileFromS3(existingCampus.logo).catch(console.error);
    }

    // Upload new logo to S3
    const { url } = await uploadFileToS3(req.file, 'campuses');

    // Update campus with new logo URL
    const updatedCampus = await campusService.updateCampus(
      campusId,
      { logo: url }
    );

    res.json({ success: true, data: updatedCampus });
  } catch (err) {
    next(err);
  }
};
