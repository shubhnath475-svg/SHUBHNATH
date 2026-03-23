import { useState } from 'react';
import { Check, Zap, Shield, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import MockRazorpay from '../components/MockRazorpay';

export default function Pricing() {
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<{name: string, price: number} | null>(null);

  const handlePlanClick = (plan: any) => {
    if (plan.price === "Custom" || plan.price === "₹0") return;
    const priceNum = parseInt(plan.price.replace('₹', ''));
    setSelectedPlan({ name: plan.name, price: priceNum });
    setIsPaymentOpen(true);
  };

  const plans = [
    {
      name: "Free",
      price: "₹0",
      description: "Perfect for students starting out.",
      features: ["All basic tools", "Standard processing", "Limited AI generation", "Community support"],
      icon: Zap,
      cta: "Current Plan",
      highlight: false
    },
    {
      name: "Pro",
      price: "₹199",
      period: "/month",
      description: "For serious students who need more power.",
      features: ["Everything in Free", "Priority processing", "Unlimited AI generation", "Priority support", "No ads"],
      icon: Sparkles,
      cta: "Upgrade to Pro",
      highlight: true
    },
    {
      name: "Enterprise",
      price: "Custom",
      description: "For schools and coaching centers.",
      features: ["Everything in Pro", "Custom branding", "API access", "Dedicated account manager", "Bulk user management"],
      icon: Shield,
      cta: "Contact Sales",
      highlight: false
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
      <div className="text-center mb-16">
        <motion.h1 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          whileHover={{ scale: 1.02 }}
          className="text-4xl md:text-5xl font-display font-bold text-slate-900 mb-6 cursor-default"
        >
          Simple, Transparent Pricing
        </motion.h1>
        <p className="text-xl text-slate-600 max-w-2xl mx-auto">
          Choose the plan that's right for your academic journey.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
        {plans.map((plan, index) => (
          <div 
            key={index} 
            className={`bg-white p-10 rounded-[3rem] border ${plan.highlight ? 'border-primary shadow-xl ring-4 ring-primary/5' : 'border-slate-100 shadow-sm'} flex flex-col`}
          >
            <div className="flex items-center justify-between mb-8">
              <div className={`p-3 rounded-2xl ${plan.highlight ? 'bg-primary/10 text-primary' : 'bg-slate-100 text-slate-600'}`}>
                <plan.icon className="w-6 h-6" />
              </div>
              {plan.highlight && (
                <span className="px-4 py-1.5 bg-primary text-white text-xs font-bold rounded-full uppercase tracking-wider">Most Popular</span>
              )}
            </div>
            <h3 className="text-2xl font-display font-bold mb-2">{plan.name}</h3>
            <div className="flex items-baseline mb-6">
              <span className="text-4xl font-display font-bold">{plan.price}</span>
              {plan.period && <span className="text-slate-500 ml-1">{plan.period}</span>}
            </div>
            <p className="text-slate-600 mb-8">{plan.description}</p>
            <ul className="space-y-4 mb-10 flex-grow">
              {plan.features.map((feature, fIndex) => (
                <li key={fIndex} className="flex items-center space-x-3 text-sm">
                  <Check className="w-4 h-4 text-primary shrink-0" />
                  <span className="text-slate-700">{feature}</span>
                </li>
              ))}
            </ul>
            <button 
              onClick={() => handlePlanClick(plan)}
              className={`w-full py-4 rounded-xl font-bold transition-all ${plan.highlight ? 'bg-primary text-white hover:bg-secondary shadow-lg shadow-primary/20' : 'bg-slate-100 text-slate-900 hover:bg-slate-200'}`}
            >
              {plan.cta}
            </button>
          </div>
        ))}
      </div>

      {selectedPlan && (
        <MockRazorpay 
          isOpen={isPaymentOpen}
          onClose={() => setIsPaymentOpen(false)}
          onSuccess={() => {
            console.log(`Payment Successful! You are now subscribed to the ${selectedPlan.name} plan.`);
          }}
          amount={selectedPlan.price}
          planName={`${selectedPlan.name} Plan`}
        />
      )}
    </div>
  );
}
