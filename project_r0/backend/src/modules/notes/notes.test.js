import notesService from './notes.service.js';
import notesRepository from './notes.repository.js';
import { AppError } from '../../shared/utils/error.js';

// Mock the repository
jest.mock('./notes.repository.js');

describe('Notes Service - getNotesByTaskId', () => {
  
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Pagination Tests', () => {
    
    test('should return first page with default pagination (page=1, limit=20)', async () => {
      const mockNotes = Array.from({ length: 20 }, (_, i) => ({
        id: i + 1,
        task_id: 1,
        title: `Note ${i + 1}`,
        content: `Content ${i + 1}`,
        created_at: new Date('2024-01-15')
      }));

      notesRepository.getNotesByTaskId.mockResolvedValue(mockNotes);
      notesRepository.storeActivity.mockResolvedValue({ activity: true });

      const result = await notesService.getNotesByTaskId(1, {});

      expect(notesRepository.getNotesByTaskId).toHaveBeenCalledWith(1, { skip: 0, take: 20 });
      expect(result.notes.length).toBe(20);
      expect(result.page).toBe(1);
      expect(result.limit).toBe(20);
      expect(result.count).toBe(20);
    });

    test('should return second page with page=2 and limit=10', async () => {
      const mockNotes = Array.from({ length: 10 }, (_, i) => ({
        id: i + 21,
        task_id: 1,
        title: `Note ${i + 21}`,
        content: `Content ${i + 21}`,
        created_at: new Date('2024-01-15')
      }));

      notesRepository.getNotesByTaskId.mockResolvedValue(mockNotes);
      notesRepository.storeActivity.mockResolvedValue({ activity: true });

      const result = await notesService.getNotesByTaskId(1, { page: 2, limit: 10 });

      expect(notesRepository.getNotesByTaskId).toHaveBeenCalledWith(1, { skip: 10, take: 10 });
      expect(result.notes.length).toBe(10);
      expect(result.page).toBe(2);
      expect(result.limit).toBe(10);
    });

    test('should handle custom limit (max 100)', async () => {
      const mockNotes = Array.from({ length: 50 }, (_, i) => ({
        id: i + 1,
        task_id: 1,
        title: `Note ${i + 1}`,
        content: `Content ${i + 1}`,
        created_at: new Date('2024-01-15')
      }));

      notesRepository.getNotesByTaskId.mockResolvedValue(mockNotes);
      notesRepository.storeActivity.mockResolvedValue({ activity: true });

      const result = await notesService.getNotesByTaskId(1, { page: 1, limit: 50 });

      expect(notesRepository.getNotesByTaskId).toHaveBeenCalledWith(1, { skip: 0, take: 50 });
      expect(result.limit).toBe(50);
    });
  });

  describe('Date Range Filtering Tests', () => {
    
    test('should filter notes by fromDate only', async () => {
      const fromDate = new Date('2024-01-01');
      const mockNotes = Array.from({ length: 5 }, (_, i) => ({
        id: i + 1,
        task_id: 1,
        title: `Note ${i + 1}`,
        content: `Content ${i + 1}`,
        created_at: new Date('2024-01-15')
      }));

      notesRepository.getNotesByTaskId.mockResolvedValue(mockNotes);
      notesRepository.storeActivity.mockResolvedValue({ activity: true });

      const result = await notesService.getNotesByTaskId(1, { fromDate });

      expect(notesRepository.getNotesByTaskId).toHaveBeenCalledWith(1, { skip: 0, take: 20, fromDate });
      expect(result.fromDate).toEqual(fromDate);
      expect(result.toDate).toBeUndefined();
    });

    test('should filter notes by toDate only', async () => {
      const toDate = new Date('2024-12-31');
      const mockNotes = Array.from({ length: 8 }, (_, i) => ({
        id: i + 1,
        task_id: 1,
        title: `Note ${i + 1}`,
        content: `Content ${i + 1}`,
        created_at: new Date('2024-06-15')
      }));

      notesRepository.getNotesByTaskId.mockResolvedValue(mockNotes);
      notesRepository.storeActivity.mockResolvedValue({ activity: true });

      const result = await notesService.getNotesByTaskId(1, { toDate });

      expect(notesRepository.getNotesByTaskId).toHaveBeenCalledWith(1, { skip: 0, take: 20, toDate });
      expect(result.toDate).toEqual(toDate);
      expect(result.fromDate).toBeUndefined();
    });

    test('should filter notes by both fromDate and toDate', async () => {
      const fromDate = new Date('2024-01-01');
      const toDate = new Date('2024-12-31');
      const mockNotes = Array.from({ length: 12 }, (_, i) => ({
        id: i + 1,
        task_id: 1,
        title: `Note ${i + 1}`,
        content: `Content ${i + 1}`,
        created_at: new Date('2024-06-15')
      }));

      notesRepository.getNotesByTaskId.mockResolvedValue(mockNotes);
      notesRepository.storeActivity.mockResolvedValue({ activity: true });

      const result = await notesService.getNotesByTaskId(1, { fromDate, toDate });

      expect(notesRepository.getNotesByTaskId).toHaveBeenCalledWith(1, { 
        skip: 0, 
        take: 20, 
        fromDate, 
        toDate 
      });
      expect(result.fromDate).toEqual(fromDate);
      expect(result.toDate).toEqual(toDate);
    });
  });

  describe('Combined Pagination and Date Filtering', () => {
    
    test('should apply both pagination and date filtering', async () => {
      const fromDate = new Date('2024-01-01');
      const toDate = new Date('2024-12-31');
      const mockNotes = Array.from({ length: 15 }, (_, i) => ({
        id: i + 1,
        task_id: 1,
        title: `Note ${i + 1}`,
        content: `Content ${i + 1}`,
        created_at: new Date('2024-06-15')
      }));

      notesRepository.getNotesByTaskId.mockResolvedValue(mockNotes);
      notesRepository.storeActivity.mockResolvedValue({ activity: true });

      const result = await notesService.getNotesByTaskId(1, { 
        page: 2, 
        limit: 15,
        fromDate, 
        toDate 
      });

      expect(notesRepository.getNotesByTaskId).toHaveBeenCalledWith(1, { 
        skip: 15, 
        take: 15,
        fromDate,
        toDate
      });
      expect(result.page).toBe(2);
      expect(result.limit).toBe(15);
      expect(result.fromDate).toEqual(fromDate);
      expect(result.toDate).toEqual(toDate);
    });
  });

  describe('Error Handling', () => {
    
    test('should throw 422 error if task_id is missing', async () => {
      try {
        await notesService.getNotesByTaskId(null);
        fail('Should have thrown an error');
      } catch (error) {
        expect(error).toBeInstanceOf(AppError);
        expect(error.statusCode).toBe(422);
        expect(error.message).toContain('Task ID is required');
      }
    });

    test('should throw 404 error if no notes found', async () => {
      notesRepository.getNotesByTaskId.mockResolvedValue([]);

      try {
        await notesService.getNotesByTaskId(1);
        fail('Should have thrown an error');
      } catch (error) {
        expect(error).toBeInstanceOf(AppError);
        expect(error.statusCode).toBe(404);
        expect(error.message).toContain('No notes found');
      }
    });

    test('should store activity log on successful retrieval', async () => {
      const mockNotes = [{ id: 1, task_id: 1, title: 'Test', created_at: new Date() }];
      notesRepository.getNotesByTaskId.mockResolvedValue(mockNotes);
      notesRepository.storeActivity.mockResolvedValue({ activity: true });

      await notesService.getNotesByTaskId(1, { page: 1, limit: 20 });

      expect(notesRepository.storeActivity).toHaveBeenCalledWith(
        expect.objectContaining({
          entity_type: 'NOTE',
          entity_id: 1,
          action: 'GET_NOTES_BY_TASK',
          metadata: expect.objectContaining({
            task_id: 1,
            count: 1,
            page: 1,
            limit: 20
          })
        })
      );
    });
  });

  describe('Response Format', () => {
    
    test('should return correct response structure', async () => {
      const mockNotes = [{ id: 1, task_id: 1, title: 'Test', created_at: new Date() }];
      notesRepository.getNotesByTaskId.mockResolvedValue(mockNotes);
      notesRepository.storeActivity.mockResolvedValue({ activity: 'log' });

      const result = await notesService.getNotesByTaskId(1, { page: 1, limit: 20 });

      expect(result).toHaveProperty('message', 'Notes fetched successfully.');
      expect(result).toHaveProperty('notes');
      expect(result).toHaveProperty('count');
      expect(result).toHaveProperty('page');
      expect(result).toHaveProperty('limit');
      expect(result).toHaveProperty('activity');
    });
  });
});
