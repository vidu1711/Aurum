const recordService = require('../services/recordService');
const { asyncHandler } = require('../utils/asyncHandler');
const { success, created, paginated } = require('../utils/response');

const createRecord = asyncHandler(async (req, res) => {
  const record = await recordService.createRecord(req.body);
  created(res, record, 'Record created successfully.');
});

const listRecords = asyncHandler(async (req, res) => {
  const { records, meta } = await recordService.listRecords(req.query);
  paginated(res, records, meta);
});

const getRecord = asyncHandler(async (req, res) => {
  const record = await recordService.getRecordById(req.params.id);
  success(res, record);
});

const updateRecord = asyncHandler(async (req, res) => {
  const updated = await recordService.updateRecord(req.params.id, req.body);
  success(res, updated, 'Record updated successfully.');
});

const deleteRecord = asyncHandler(async (req, res) => {
  await recordService.deleteRecord(req.params.id);
  success(res, null, 'Record deleted successfully.');
});

module.exports = { createRecord, listRecords, getRecord, updateRecord, deleteRecord };
