import FocusService from './focus.service.js';
import focusSessionRepository from './focus.repository.js';

// Mock the repository
jest.mock('./focus.repository.js');

describe('Focus Service - Session Retrieval', () => {
  
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET Focus Sessions by User', () => {
    
    describe('Pagination', () => {
      
      test('should return first page of user sessions with default pagination', async () => {
        const userId = 123;
        const mockSessions = Array.from({ length: 20 }, (_, i) => ({
          id: i + 1,
          userId,
          taskId: i + 1,
          startTime: new Date('2024-01-15T10:00:00'),
          endTime: new Date('2024-01-15T11:00:00'),
          duration: 3600
        }));

        focusSessionRepository.getSessionsByUserId.mockResolvedValue(mockSessions);

        const result = await FocusService.getUserFocusSessions(userId, {});

        expect(focusSessionRepository.getSessionsByUserId).toHaveBeenCalledWith(
          userId,
          { skip: 0, take: 20 }
        );
        expect(result.focusSessions.length).toBe(20);
        expect(result.page).toBe(1);
        expect(result.limit).toBe(20);
        expect(result.count).toBe(20);
      });

      test('should return specific page of user sessions', async () => {
        const userId = 123;
        const mockSessions = Array.from({ length: 10 }, (_, i) => ({
          id: i + 11,
          userId,
          taskId: i + 11,
          startTime: new Date('2024-01-20T10:00:00'),
          endTime: new Date('2024-01-20T11:00:00'),
          duration: 3600
        }));

        focusSessionRepository.getSessionsByUserId.mockResolvedValue(mockSessions);

        const result = await FocusService.getUserFocusSessions(userId, { page: 2, limit: 10 });

        expect(focusSessionRepository.getSessionsByUserId).toHaveBeenCalledWith(
          userId,
          { skip: 10, take: 10 }
        );
        expect(result.focusSessions.length).toBe(10);
        expect(result.page).toBe(2);
        expect(result.limit).toBe(10);
      });

      test('should handle custom limit', async () => {
        const userId = 123;
        const mockSessions = Array.from({ length: 50 }, (_, i) => ({
          id: i + 1,
          userId,
          taskId: i + 1,
          startTime: new Date('2024-01-15T10:00:00'),
          endTime: new Date('2024-01-15T11:00:00'),
          duration: 3600
        }));

        focusSessionRepository.getSessionsByUserId.mockResolvedValue(mockSessions);

        const result = await FocusService.getUserFocusSessions(userId, { limit: 50 });

        expect(focusSessionRepository.getSessionsByUserId).toHaveBeenCalledWith(
          userId,
          { skip: 0, take: 50 }
        );
        expect(result.limit).toBe(50);
      });
    });

    describe('Date Range Filtering', () => {
      
      test('should filter by fromDate', async () => {
        const userId = 123;
        const fromDate = new Date('2024-01-01');
        const mockSessions = Array.from({ length: 5 }, (_, i) => ({
          id: i + 1,
          userId,
          taskId: i + 1,
          startTime: new Date('2024-01-15T10:00:00'),
          endTime: new Date('2024-01-15T11:00:00'),
          duration: 3600
        }));

        focusSessionRepository.getSessionsByUserId.mockResolvedValue(mockSessions);

        const result = await FocusService.getUserFocusSessions(userId, { fromDate });

        expect(focusSessionRepository.getSessionsByUserId).toHaveBeenCalledWith(
          userId,
          { skip: 0, take: 20, fromDate }
        );
        expect(result.fromDate).toEqual(fromDate);
      });

      test('should filter by toDate', async () => {
        const userId = 123;
        const toDate = new Date('2024-12-31');
        const mockSessions = Array.from({ length: 8 }, (_, i) => ({
          id: i + 1,
          userId,
          taskId: i + 1,
          startTime: new Date('2024-06-15T10:00:00'),
          endTime: new Date('2024-06-15T11:00:00'),
          duration: 3600
        }));

        focusSessionRepository.getSessionsByUserId.mockResolvedValue(mockSessions);

        const result = await FocusService.getUserFocusSessions(userId, { toDate });

        expect(focusSessionRepository.getSessionsByUserId).toHaveBeenCalledWith(
          userId,
          { skip: 0, take: 20, toDate }
        );
        expect(result.toDate).toEqual(toDate);
      });

      test('should filter by both fromDate and toDate', async () => {
        const userId = 123;
        const fromDate = new Date('2024-01-01');
        const toDate = new Date('2024-12-31');
        const mockSessions = Array.from({ length: 12 }, (_, i) => ({
          id: i + 1,
          userId,
          taskId: i + 1,
          startTime: new Date('2024-06-15T10:00:00'),
          endTime: new Date('2024-06-15T11:00:00'),
          duration: 3600
        }));

        focusSessionRepository.getSessionsByUserId.mockResolvedValue(mockSessions);

        const result = await FocusService.getUserFocusSessions(userId, { fromDate, toDate });

        expect(focusSessionRepository.getSessionsByUserId).toHaveBeenCalledWith(
          userId,
          { skip: 0, take: 20, fromDate, toDate }
        );
        expect(result.fromDate).toEqual(fromDate);
        expect(result.toDate).toEqual(toDate);
      });
    });

    describe('Response Format', () => {
      
      test('should return correct response structure', async () => {
        const userId = 123;
        const mockSessions = [
          {
            id: 1,
            userId,
            taskId: 1,
            startTime: new Date('2024-01-15T10:00:00'),
            endTime: new Date('2024-01-15T11:00:00'),
            duration: 3600
          }
        ];

        focusSessionRepository.getSessionsByUserId.mockResolvedValue(mockSessions);

        const result = await FocusService.getUserFocusSessions(userId, {});

        expect(result).toHaveProperty('message', 'Focus sessions fetched successfully.');
        expect(result).toHaveProperty('focusSessions');
        expect(result).toHaveProperty('count');
        expect(result).toHaveProperty('page');
        expect(result).toHaveProperty('limit');
      });
    });
  });

  describe('GET Focus Sessions by Task', () => {
    
    describe('Pagination', () => {
      
      test('should return first page of task sessions with default pagination', async () => {
        const taskId = 456;
        const mockSessions = Array.from({ length: 20 }, (_, i) => ({
          id: i + 1,
          userId: i + 1,
          taskId,
          startTime: new Date('2024-01-15T10:00:00'),
          endTime: new Date('2024-01-15T11:00:00'),
          duration: 3600
        }));

        focusSessionRepository.getSessionsByTaskId.mockResolvedValue(mockSessions);

        const result = await FocusService.getTaskFocusSessions(taskId, {});

        expect(focusSessionRepository.getSessionsByTaskId).toHaveBeenCalledWith(
          taskId,
          { skip: 0, take: 20 }
        );
        expect(result.focusSessions.length).toBe(20);
        expect(result.page).toBe(1);
        expect(result.limit).toBe(20);
        expect(result.count).toBe(20);
      });

      test('should return specific page of task sessions', async () => {
        const taskId = 456;
        const mockSessions = Array.from({ length: 15 }, (_, i) => ({
          id: i + 31,
          userId: i + 31,
          taskId,
          startTime: new Date('2024-01-20T10:00:00'),
          endTime: new Date('2024-01-20T11:00:00'),
          duration: 3600
        }));

        focusSessionRepository.getSessionsByTaskId.mockResolvedValue(mockSessions);

        const result = await FocusService.getTaskFocusSessions(taskId, { page: 3, limit: 15 });

        expect(focusSessionRepository.getSessionsByTaskId).toHaveBeenCalledWith(
          taskId,
          { skip: 30, take: 15 }
        );
        expect(result.page).toBe(3);
        expect(result.limit).toBe(15);
      });

      test('should calculate skip correctly for pagination', async () => {
        const taskId = 456;
        const mockSessions = [];

        focusSessionRepository.getSessionsByTaskId.mockResolvedValue(mockSessions);

        // Test various page/limit combinations
        const testCases = [
          { page: 1, limit: 10, expectedSkip: 0 },
          { page: 2, limit: 10, expectedSkip: 10 },
          { page: 3, limit: 20, expectedSkip: 40 },
          { page: 5, limit: 25, expectedSkip: 100 }
        ];

        for (const testCase of testCases) {
          focusSessionRepository.getSessionsByTaskId.mockClear();
          await FocusService.getTaskFocusSessions(taskId, { 
            page: testCase.page, 
            limit: testCase.limit 
          });
          
          expect(focusSessionRepository.getSessionsByTaskId).toHaveBeenCalledWith(
            taskId,
            { skip: testCase.expectedSkip, take: testCase.limit }
          );
        }
      });
    });

    describe('Date Range Filtering', () => {
      
      test('should filter by fromDate', async () => {
        const taskId = 456;
        const fromDate = new Date('2024-01-01');
        const mockSessions = Array.from({ length: 7 }, (_, i) => ({
          id: i + 1,
          userId: i + 1,
          taskId,
          startTime: new Date('2024-01-15T10:00:00'),
          endTime: new Date('2024-01-15T11:00:00'),
          duration: 3600
        }));

        focusSessionRepository.getSessionsByTaskId.mockResolvedValue(mockSessions);

        const result = await FocusService.getTaskFocusSessions(taskId, { fromDate });

        expect(focusSessionRepository.getSessionsByTaskId).toHaveBeenCalledWith(
          taskId,
          { skip: 0, take: 20, fromDate }
        );
        expect(result.fromDate).toEqual(fromDate);
      });

      test('should filter by toDate', async () => {
        const taskId = 456;
        const toDate = new Date('2024-12-31');
        const mockSessions = Array.from({ length: 9 }, (_, i) => ({
          id: i + 1,
          userId: i + 1,
          taskId,
          startTime: new Date('2024-06-15T10:00:00'),
          endTime: new Date('2024-06-15T11:00:00'),
          duration: 3600
        }));

        focusSessionRepository.getSessionsByTaskId.mockResolvedValue(mockSessions);

        const result = await FocusService.getTaskFocusSessions(taskId, { toDate });

        expect(focusSessionRepository.getSessionsByTaskId).toHaveBeenCalledWith(
          taskId,
          { skip: 0, take: 20, toDate }
        );
        expect(result.toDate).toEqual(toDate);
      });

      test('should filter by both fromDate and toDate', async () => {
        const taskId = 456;
        const fromDate = new Date('2024-03-01');
        const toDate = new Date('2024-09-30');
        const mockSessions = Array.from({ length: 6 }, (_, i) => ({
          id: i + 1,
          userId: i + 1,
          taskId,
          startTime: new Date('2024-06-15T10:00:00'),
          endTime: new Date('2024-06-15T11:00:00'),
          duration: 3600
        }));

        focusSessionRepository.getSessionsByTaskId.mockResolvedValue(mockSessions);

        const result = await FocusService.getTaskFocusSessions(taskId, { fromDate, toDate });

        expect(focusSessionRepository.getSessionsByTaskId).toHaveBeenCalledWith(
          taskId,
          { skip: 0, take: 20, fromDate, toDate }
        );
        expect(result.fromDate).toEqual(fromDate);
        expect(result.toDate).toEqual(toDate);
      });
    });

    describe('Combined Pagination and Filtering', () => {
      
      test('should apply both pagination and date filtering for task sessions', async () => {
        const taskId = 456;
        const fromDate = new Date('2024-01-01');
        const toDate = new Date('2024-12-31');
        const mockSessions = Array.from({ length: 25 }, (_, i) => ({
          id: i + 26,
          userId: i + 26,
          taskId,
          startTime: new Date('2024-06-15T10:00:00'),
          endTime: new Date('2024-06-15T11:00:00'),
          duration: 3600
        }));

        focusSessionRepository.getSessionsByTaskId.mockResolvedValue(mockSessions);

        const result = await FocusService.getTaskFocusSessions(taskId, { 
          page: 2,
          limit: 25,
          fromDate,
          toDate
        });

        expect(focusSessionRepository.getSessionsByTaskId).toHaveBeenCalledWith(
          taskId,
          { skip: 25, take: 25, fromDate, toDate }
        );
        expect(result.page).toBe(2);
        expect(result.limit).toBe(25);
        expect(result.fromDate).toEqual(fromDate);
        expect(result.toDate).toEqual(toDate);
      });
    });

    describe('Response Format', () => {
      
      test('should return correct response structure for task sessions', async () => {
        const taskId = 456;
        const mockSessions = [
          {
            id: 1,
            userId: 1,
            taskId,
            startTime: new Date('2024-01-15T10:00:00'),
            endTime: new Date('2024-01-15T11:00:00'),
            duration: 3600
          }
        ];

        focusSessionRepository.getSessionsByTaskId.mockResolvedValue(mockSessions);

        const result = await FocusService.getTaskFocusSessions(taskId, {});

        expect(result).toHaveProperty('message', 'Focus sessions fetched successfully.');
        expect(result).toHaveProperty('focusSessions');
        expect(result).toHaveProperty('count', 1);
        expect(result).toHaveProperty('page', 1);
        expect(result).toHaveProperty('limit', 20);
      });
    });
  });

  describe('Edge Cases', () => {
    
    test('should handle empty results for user sessions', async () => {
      const userId = 999;
      focusSessionRepository.getSessionsByUserId.mockResolvedValue([]);

      const result = await FocusService.getUserFocusSessions(userId, {});

      expect(result.focusSessions.length).toBe(0);
      expect(result.count).toBe(0);
    });

    test('should handle empty results for task sessions', async () => {
      const taskId = 999;
      focusSessionRepository.getSessionsByTaskId.mockResolvedValue([]);

      const result = await FocusService.getTaskFocusSessions(taskId, {});

      expect(result.focusSessions.length).toBe(0);
      expect(result.count).toBe(0);
    });

    test('should handle max limit (100)', async () => {
      const userId = 123;
      const mockSessions = Array.from({ length: 100 }, (_, i) => ({
        id: i + 1,
        userId,
        taskId: i + 1,
        startTime: new Date('2024-01-15T10:00:00'),
        endTime: new Date('2024-01-15T11:00:00'),
        duration: 3600
      }));

      focusSessionRepository.getSessionsByUserId.mockResolvedValue(mockSessions);

      const result = await FocusService.getUserFocusSessions(userId, { limit: 100 });

      expect(result.limit).toBe(100);
      expect(result.focusSessions.length).toBe(100);
    });

    test('should handle single result', async () => {
      const taskId = 456;
      const mockSessions = [
        {
          id: 1,
          userId: 1,
          taskId,
          startTime: new Date('2024-01-15T10:00:00'),
          endTime: new Date('2024-01-15T11:00:00'),
          duration: 3600
        }
      ];

      focusSessionRepository.getSessionsByTaskId.mockResolvedValue(mockSessions);

      const result = await FocusService.getTaskFocusSessions(taskId, {});

      expect(result.focusSessions.length).toBe(1);
      expect(result.count).toBe(1);
    });
  });
});
