const express = require('express');
const router = express.Router();

const v1Routes = require('./v1');

router.use('/v1', v1Routes);

// Future versions can be added here
// const v2Routes = require('./v2');
// router.use('/v2', v2Routes);

module.exports = router;
