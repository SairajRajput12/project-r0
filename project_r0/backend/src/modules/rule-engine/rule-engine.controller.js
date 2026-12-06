import ruleService from "./rule-engine.service.js";

const ruleController = {
    /**
     * POST /rules
     */
    create: async (req, res) => {
        const result = await ruleService.createRule(req.body);
        res.status(201).json({
            success: true,
            message: "Rule created successfully",
            data: result
        });
    },

    /**
     * GET /rules
     */
    getAll: async (req, res) => {
        const rules = await ruleService.getAllRules();
        res.status(200).json({
            success: true,
            data: rules
        });
    },

    /**
     * PUT /rules/:id
     */
    update: async (req, res) => {
        const { id } = req.params;
        const result = await ruleService.updateRule(id, req.body);
        res.status(200).json({
            success: true,
            message: "Rule updated successfully",
            data: result
        });
    },

    /**
     * DELETE /rules/:id
     */
    remove: async (req, res) => {
        const { id } = req.params;
        await ruleService.deleteRule(id);
        res.status(200).json({
            success: true,
            message: "Rule deleted successfully"
        });
    }
};

export default ruleController;