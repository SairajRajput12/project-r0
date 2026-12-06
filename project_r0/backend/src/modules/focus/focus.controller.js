import FocusService from './focus.service.js';


export const startFocusController = async (req, res) => {
    const userId = req.user.userId;
    const result = await FocusService.startFocusSession(
        {
            ...req.body,
            userId
        },
        req.log
    );
    return res.status(201).json({
        success: true,
        message: result.message,
        data: result.focusSession
    });
};

export const stopFocusController = async (req, res) => {
  const userId = req.user.userId;

  const result = await FocusService.stopFocusSession(userId,req.log);

  res.status(200).json({
    success: true,
    message: result.message,
    data: result.focusSession
  });
};

export const getFocusSessionsByTaskController = async (req, res) => {
  const { taskId } = req.validated.params;
  const result = await FocusService.getTaskFocusSessions(taskId, req.validated.query);
  const totalPages = result.count > 0 ? Math.ceil(result.count / result.limit) : 0;

  res.status(result.count === 0 ? 204 : 200).json({
    success: true,
    message: result.message,
    count: result.count,
    page: result.page,
    limit: result.limit,
    fromDate: result.fromDate,
    toDate: result.toDate,
    pagination: {
      page: result.page,
      limit: result.limit,
      count: result.count,
      totalItems: result.count,
      totalPages
    },
    data: result.focusSessions
  });
};

export const getFocusSessionsByUserController = async (req, res) => {
  const userId = req.user.userId;
  const result = await FocusService.getUserFocusSessions(userId, req.validated.query);
  const totalPages = result.count > 0 ? Math.ceil(result.count / result.limit) : 0;

  res.status(result.count === 0 ? 204 : 200).json({
    success: true,
    message: result.message,
    count: result.count,
    page: result.page,
    limit: result.limit,
    fromDate: result.fromDate,
    toDate: result.toDate,
    pagination: {
      page: result.page,
      limit: result.limit,
      count: result.count,
      totalItems: result.count,
      totalPages
    },
    data: result.focusSessions
  });
};