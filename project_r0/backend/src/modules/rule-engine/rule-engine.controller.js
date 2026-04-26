import ruleService from "./rule-engine.service.js";

const ruleController = {
    /**
     * POST /rules
     */
    create: async (req, res) => {
        try {
            const result = await ruleService.createRule(req.body);
            res.status(201).json({
                success: true,
                message: "Rule created successfully",
                data: result
            });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    },

    /**
     * GET /rules
     */
    getAll: async (req, res) => {
        try {
            const rules = await ruleService.getAllRules();
            res.status(200).json({
                success: true,
                data: rules
            });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    },

    /**
     * PUT /rules/:id
     */
    update: async (req, res) => {
        try {
            const { id } = req.params;
            const result = await ruleService.updateRule(id, req.body);
            res.status(200).json({
                success: true,
                message: "Rule updated successfully",
                data: result
            });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    },

    /**
     * DELETE /rules/:id
     */
    remove: async (req, res) => {
        try {
            const { id } = req.params;
            await ruleService.deleteRule(id);
            res.status(200).json({
                success: true,
                message: "Rule deleted successfully"
            });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }
};

export default ruleController;