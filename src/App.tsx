import { useState } from 'react';
import { WizardLayout } from './components/Layout/WizardLayout';
import { SavedContainer, ContainerSpec, PackingResult, CargoItem } from './utils/types';
import { Packer } from './utils/packingAlgorithm';
import { Step1 } from './components/Steps/Step1_Container';
import { Step2 } from './components/Steps/Step2_Items';
import { Step3 } from './components/Steps/Step3_Result';
import { ErrorBoundary } from './components/Common/ErrorBoundary';

function App() {
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedContainer, setSelectedContainer] = useState<ContainerSpec | null>(null);
  const [results, setResults] = useState<PackingResult[]>([]);
  const [activeResultIndex, setActiveResultIndex] = useState(0);

  const handleContainerSelect = (container: SavedContainer) => {
    setSelectedContainer(container);
    setCurrentStep(2);
  };

  const handleCalculate = (items: CargoItem[]) => {
    if (selectedContainer) {
      const packer = new Packer();
      const resArray = packer.pack(selectedContainer, items);
      setResults(resArray);
      setActiveResultIndex(0);
      setCurrentStep(3);
    }
  };

  return (
    <WizardLayout currentStep={currentStep}>
      <ErrorBoundary>
        {currentStep === 1 && <Step1 onNext={handleContainerSelect} />}
        {currentStep === 2 && (
          <Step2
            selectedContainer={selectedContainer}
            onBack={() => setCurrentStep(1)}
            onCalculate={handleCalculate}
          />
        )}
        {currentStep === 3 && (
          <Step3
            onBack={() => setCurrentStep(2)}
            onRestart={() => setCurrentStep(1)}
            container={selectedContainer}
            results={results}
            activeIndex={activeResultIndex}
            onPageChange={setActiveResultIndex}
          />
        )}
      </ErrorBoundary>
    </WizardLayout>
  );
}

export default App;
