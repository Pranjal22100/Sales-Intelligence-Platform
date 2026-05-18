const { execSync } = require('child_process');

const runStep = (file) => {
  console.log(`\n>>> Running: ${file} ...`);
  try {
    // Executes the node command and prints output to your terminal
    execSync(`node etl/${file}`, { stdio: 'inherit' });
  } catch (err) {
    console.error(`❌ Error in ${file}. Stopping pipeline.`);
    process.exit(1);
  }
};

const main = () => {
  console.log('🚀 STARTING FULL ETL PIPELINE');
  
  runStep('01_init_schema.js');
  runStep('02_bronze.js');
  runStep('03_silver.js');
  runStep('04_gold.js');

  console.log('\n✨ FULL PIPELINE COMPLETED SUCCESSFULLY! ✨');
};

main();