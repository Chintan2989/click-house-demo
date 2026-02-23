import { Subject, ISubject } from './subject.model';
import mongoose from 'mongoose';

export class SubjectService {
  // Get all subjects with optional filters
  async getAllSubjects(
    campus?: string,
    teacher?: string
  ) {
    const filter: any = { isActive: true };
    if (campus) filter.campus = new mongoose.Types.ObjectId(campus);
    if (teacher) filter.teacher = teacher;

    console.log('Fetching subjects with filter:', filter);

    return await Subject.find(filter)
      .populate('teacher', 'name email phone')
      .populate('class', 'name')
      .populate('campus', 'campusName')
      .sort({ name: 1 });
  }

  // Get subject by ID
  async getSubjectById(id: string) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new Error('Invalid subject ID');
    }

    const subject = await Subject.findById(id)
      .populate('teacher', 'name email phone qualification')
      .populate('class', 'className grade section')
      .populate('campus', 'campusName campusType')

    if (!subject) {
      throw new Error('Subject not found');
    }

    return subject;
  }

  // Create new subject
  async createSubject(data: Partial<ISubject>) {
    const subject = new Subject(data);
    await subject.save();
    return await this.getSubjectById(subject._id.toString());
  }

  // Update subject
  async updateSubject(id: string, data: Partial<ISubject>) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new Error('Invalid subject ID');
    }

    const subject = await Subject.findByIdAndUpdate(
      id,
      { $set: data },
      { new: true, runValidators: true }
    )
      .populate('teacher', 'name email phone')
      .populate('class', 'className grade');

    if (!subject) {
      throw new Error('Subject not found');
    }

    return subject;
  }

  // Delete subject (soft delete)
  async deleteSubject(id: string) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new Error('Invalid subject ID');
    }

    const subject = await Subject.findByIdAndUpdate(
      id,
      { $set: { isActive: false } },
      { new: true }
    );

    if (!subject) {
      throw new Error('Subject not found');
    }

    return subject;
  }

  // Hard delete subject
  async hardDeleteSubject(id: string) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new Error('Invalid subject ID');
    }

    const subject = await Subject.findByIdAndDelete(id);

    if (!subject) {
      throw new Error('Subject not found');
    }

    return subject;
  }

  // Get subjects by campus
  async getSubjectsByCampus(campusId: string) {
    if (!mongoose.Types.ObjectId.isValid(campusId)) {
      throw new Error('Invalid campus ID');
    }

    return await Subject.find({ campus: campusId, isActive: true })
      .populate('teacher', 'name email')
      .populate('class', 'className grade')
      .sort({ name: 1 });
  }

  // Get subjects by teacher
  async getSubjectsByTeacher(teacherId: string) {
    if (!mongoose.Types.ObjectId.isValid(teacherId)) {
      throw new Error('Invalid teacher ID');
    }

    return await Subject.find({ teacher: teacherId, isActive: true })
      .populate('class', 'className grade')
      .sort({ name: 1 });
  }

  // Get subjects by class
  async getSubjectsByClass(classId: string) {
    if (!mongoose.Types.ObjectId.isValid(classId)) {
      throw new Error('Invalid class ID');
    }

    return await Subject.find({ class: classId, isActive: true })
      .populate('teacher', 'name email phone')
      .sort({ name: 1 });
  }
}

export const subjectService = new SubjectService();
